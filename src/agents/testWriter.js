import fs from "node:fs/promises";
import path from "node:path";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { getModel } from "../llm/getModel.js";
import { IssueTestSchema, getIssueTestPath } from "./testSchema.js";
import {
  TEST_WRITER_SYSTEM_PROMPT,
  buildTestWriterTask,
} from "./testWriterPrompt.js";
import { resetWorkspace } from "../repo/git.js";

export async function testWriter(state) {
  const round = state.testWriterRounds + 1;
  console.log(`🧪 Test Writer: round ${round}`);

  // 1. Start from the original code
  await resetWorkspace(state.repoPath);

  // 2. Where the test goes (decided by our code, not the model)
  const testPath = getIssueTestPath(state.issue.number);

  // 3. Ask the model for the test (issue + code only, no plan)
  const messages = [
    new SystemMessage(TEST_WRITER_SYSTEM_PROMPT),
    new HumanMessage(
      buildTestWriterTask({
        issue: state.issue,
        codeContext: state.codeContext,
        testPath,
      }),
    ),
  ];
  if (state.testFeedback) {
    messages.push(
      new HumanMessage(
        `Your previous test was rejected:\n${state.testFeedback}\nWrite a better test that fails on the current code.`,
      ),
    );
  }

  const model = getModel().withStructuredOutput(IssueTestSchema, {
    name: "issue_test",
  });
  const result = await model.invoke(messages);

  // 4. Write the test file into the repo
  const fullPath = path.join(state.repoPath, testPath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, result.content, "utf-8");

  console.log(`   📄 ${testPath}: ${result.whatItChecks}`);

  return {
    issueTestPath: testPath,
    issueTestCheck: result.whatItChecks,
    testWriterRounds: round,
    logs: [`test writer: round ${round}, wrote ${testPath}`],
  };
}
