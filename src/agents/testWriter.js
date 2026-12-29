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

// Adds "1: ", "2: " ... in front of each line so error line numbers make sense
function withLineNumbers(text) {
  return text
    .split("\n")
    .map((line, index) => `${index + 1}: ${line}`)
    .join("\n");
}

// Reads the previous test file; returns "" if it does not exist
async function readPreviousTest(fullPath) {
  try {
    return await fs.readFile(fullPath, "utf-8");
  } catch {
    return "";
  }
}

export async function testWriter(state) {
  const round = state.testWriterRounds + 1;
  console.log(`🧪 Test Writer: round ${round}`);

  // 1. Where the test goes (decided by our code, not the model)
  const testPath = getIssueTestPath(state.issue.number);
  const fullPath = path.join(state.repoPath, testPath);

  // 2. Save the previous test BEFORE reset deletes it
  const previousTest = state.testFeedback
    ? await readPreviousTest(fullPath)
    : "";

  // 3. Start from the original code
  await resetWorkspace(state.repoPath);

  // 4. Ask the model for the test (issue + code only, no plan)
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
    const previousPart = previousTest
      ? `Your previous test (with line numbers, the numbers are NOT part of the code):\n${withLineNumbers(previousTest)}\n\n`
      : "";
    messages.push(
      new HumanMessage(
        `${previousPart}It was rejected for this reason:\n${state.testFeedback}\n\n` +
          `Find the exact problem (check the line mentioned in the error), fix it, ` +
          `and return the complete corrected test file. It must run and fail on the current code.`,
      ),
    );
  }

  const model = getModel().withStructuredOutput(IssueTestSchema, {
    name: "issue_test",
  });
  const result = await model.invoke(messages);

  // 5. Write the test file into the repo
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
