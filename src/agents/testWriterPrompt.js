export const TEST_WRITER_SYSTEM_PROMPT = `You are the Test Writer in a team of AI agents that fix GitHub issues.

Your job: write ONE test file that reproduces the issue.
- It must FAIL on the current code, because the bug is still there.
- It must PASS once the issue is correctly fixed.

You are not shown the fix plan on purpose. Base the test only on the issue and the current code.

Rules:
- Use only node:test and node:assert/strict. Node built-in modules (fs, path, os) are allowed. No other libraries.
- Import the code under test with a relative path from the test file's location.
- Test the behaviour the issue describes, not internal details that a valid fix might change.
- Keep it small: one to three test cases.
- Make it self-contained: create any temporary files or folders under os.tmpdir() and delete them at the end. Never modify files in the repository.
- It must be fast and deterministic. No network, no timers longer than a few seconds, no randomness.
- Return the complete file content, never placeholders.`;

const MAX_BODY_CHARS = 4000;
const FENCE = "```";

export function buildTestWriterTask({ issue, codeContext, testPath }) {
  const body = issue.body.slice(0, MAX_BODY_CHARS) || "(no description)";

  const codeSection = codeContext
    .map((file) => `### ${file.path}\n${FENCE}\n${file.content}\n${FENCE}`)
    .join("\n\n");

  return `## Issue #${issue.number}: ${issue.title}

${body}

## Test file location
${testPath}
Imports are relative to this file. For example, src/tools/searchCode.js is imported as "../src/tools/searchCode.js".

## Current code
${codeSection || "(no files were read)"}

Write the test file.`;
}
