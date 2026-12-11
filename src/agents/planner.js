import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { getModel } from "../llm/getModel.js";
import { PlanSchema } from "./planSchema.js";
import { PLANNER_SYSTEM_PROMPT, buildPlannerTask } from "./plannerPrompt.js";
import { MAX_RESEARCH_ROUNDS } from "../graph/routers.js";

export async function planner(state) {
  console.log("🧠 Planner: creating fix plan");

  const canRequestMore = state.researchRounds < MAX_RESEARCH_ROUNDS;

  const model = getModel().withStructuredOutput(PlanSchema, {
    name: "fix_plan",
  });

  const plan = await model.invoke([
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
  ]);

  // The router would ignore the request anyway, so make the plan honest
  if (!canRequestMore) plan.needsMoreContext = false;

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
