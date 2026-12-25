import { z } from "zod";

export const ISSUE_TEST_DIR = "agent-tests";

export function getIssueTestPath(issueNumber) {
  return `${ISSUE_TEST_DIR}/issue-${issueNumber}.test.mjs`;
}

export const IssueTestSchema = z.object({
  content: z
    .string()
    .describe(
      "The full test file. Use node:test and node:assert/strict. Import the code under test with a relative path from the test file.",
    ),
  whatItChecks: z
    .string()
    .describe(
      "One sentence: the behaviour from the issue that this test checks",
    ),
});
