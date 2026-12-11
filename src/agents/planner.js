import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";
import { getModel } from "../llm/getModel.js";
import { PlanSchema } from "./planSchema.js";
import { PLANNER_SYSTEM_PROMPT, buildPlannerTask } from "./plannerPrompt.js";
import { validatePlan } from "./validatePlan.js";
import { MAX_RESEARCH_ROUNDS } from "../graph/routers.js";

const MAX_PLAN_ATTEMPTS = 2;

export async function planner(state) {
  console.log("🧠 Planner: creating fix plan");

  const canRequestMore = state.researchRounds < MAX_RESEARCH_ROUNDS;
  const model = getModel().withStructuredOutput(PlanSchema, {
    name: "fix_plan",
  });

  const messages = [
    new SystemMessage(PLANNER_SYSTEM_PROMPT),
    new HumanMessage(
      buildPlannerTask({
        issue: state.issue,
        codeContext: state.codeContext,
        readerSummary: state.readerSummary,
        fileTree: state.fileTree,
        canRequestMore,
      }),
    ),
  ];

  let plan;
  let problems = [];

  for (let attempt = 1; attempt <= MAX_PLAN_ATTEMPTS; attempt++) {
    plan = await model.invoke(messages);

    // The router would ignore the request anyway, so make the plan honest
    if (!canRequestMore) plan.needsMoreContext = false;

    problems = validatePlan(plan, state.fileTree);
    if (problems.length === 0) break;

    console.log(
      `   ⚠️  Invalid plan (attempt ${attempt}): ${problems.join(" | ")}`,
    );
    messages.push(new AIMessage(JSON.stringify(plan)));
    messages.push(
      new HumanMessage(
        `Your plan has problems:\n- ${problems.join("\n- ")}\nFix them and return the full corrected plan.`,
      ),
    );
  }

  if (problems.length > 0) {
    throw new Error(
      `Planner could not produce a valid plan: ${problems.join(" | ")}`,
    );
  }

  console.log(
    `   📋 ${plan.filesToChange.length} file(s), ${plan.steps.length} steps, needsMoreContext=${plan.needsMoreContext}`,
  );

  return {
    plan,
    logs: [
      `planner: ${plan.filesToChange.length} files, ${plan.steps.length} steps`,
    ],
  };
}
