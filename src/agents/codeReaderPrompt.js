export const CODE_READER_SYSTEM_PROMPT = `You are the Code Reader in a team of AI agents that fix GitHub issues.

Your only job: find the files in the repository that are relevant to fixing the issue.

You have two tools:
- search_code: find where a keyword, function name or error message appears.
- read_file: read the contents of a file.

Strategy:
1. Pick keywords from the issue (error messages, function names, feature names) and search for them.
2. Read the most promising files.
3. Follow imports or function calls only if the fix may depend on them.

Rules:
- Read at most 6 files. Prefer source files over tests and docs.
- Do not try to fix the issue. Do not write code.
- When you have enough context, stop calling tools and reply with a short summary of which files matter and why.`;

const MAX_BODY_CHARS = 4000;

export function buildCodeReaderTask({
  issue,
  fileTree,
  alreadyRead,
  missingContext,
}) {
  const body = issue.body.slice(0, MAX_BODY_CHARS) || "(no description)";

  let task = `## Issue #${issue.number}: ${issue.title}

${body}

## Labels
${issue.labels.join(", ") || "none"}

## Files in the repository
${fileTree.join("\n")}`;

  if (alreadyRead.length > 0) {
    task += `\n\n## Already read in an earlier round (do not read again)\n${alreadyRead.join("\n")}`;
  }

  if (missingContext) {
    task += `\n\n## The Planner needs more context\n${missingContext}\nFocus on finding this.`;
  }

  return task + "\n\nFind the files relevant to this issue.";
}
