import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";
import { getModel } from "../llm/getModel.js";
import { EditsSchema } from "./editSchema.js";
import {
  CODE_WRITER_SYSTEM_PROMPT,
  buildCodeWriterTask,
} from "./codeWriterPrompt.js";
import { loadFilesForPlan } from "../repo/loadFiles.js";
import { applyEdits } from "../repo/applyEdits.js";
import { resetWorkspace, getDiff } from "../repo/git.js";

const MAX_EDIT_TRIES = 3;

export async function codeWriter(state) {
  console.log(`✍️  Code Writer: attempt ${state.attempts + 1}`);

  // 1. Start every attempt from the original code
  await resetWorkspace(state.repoPath);

  // 2. Fresh content of the files the plan wants to change
  const files = await loadFilesForPlan(
    state.repoPath,
    state.plan.filesToChange,
  );
  const allowedPaths = new Set(state.plan.filesToChange.map((f) => f.path));

  // 3. Conversation with the model
  const model = getModel().withStructuredOutput(EditsSchema, {
    name: "code_edits",
  });
  const messages = [
    new SystemMessage(CODE_WRITER_SYSTEM_PROMPT),
    new HumanMessage(
      buildCodeWriterTask({ issue: state.issue, plan: state.plan, files }),
    ),
  ];

  let response;
  let result = { applied: false, errors: [] };

  // 4. Ask for edits, check them, retry with feedback if needed
  for (let tryNumber = 1; tryNumber <= MAX_EDIT_TRIES; tryNumber++) {
    response = await model.invoke(messages);

    const offPlan = response.edits.filter((e) => !allowedPaths.has(e.path));
    if (response.edits.length === 0) {
      result = { applied: false, errors: ["No edits were returned."] };
    } else if (offPlan.length > 0) {
      result = {
        applied: false,
        errors: offPlan.map(
          (e) => `${e.path} is not in the plan. Only edit planned files.`,
        ),
      };
    } else {
      result = await applyEdits(state.repoPath, response.edits);
    }

    if (result.applied) break;

    console.log(
      `   ⚠️  Edits rejected (try ${tryNumber}): ${result.errors.join(" | ")}`,
    );
    messages.push(new AIMessage(JSON.stringify(response)));
    messages.push(
      new HumanMessage(
        `Your edits could not be applied:\n- ${result.errors.join("\n- ")}\nFix them and return the full corrected list of edits.`,
      ),
    );
  }

  if (!result.applied) {
    throw new Error(
      `Code Writer could not produce valid edits: ${result.errors.join(" | ")}`,
    );
  }

  // 5. The real change on disk, as a diff
  const patch = await getDiff(state.repoPath);
  console.log(`   📝 Changed: ${result.changedFiles.join(", ")}`);

  return {
    patch,
    writerSummary: response.summary,
    logs: [`writer: changed ${result.changedFiles.length} files`],
  };
}
