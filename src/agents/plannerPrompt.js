export const PLANNER_SYSTEM_PROMPT = `You are the Planner in a team of AI agents that fix GitHub issues.

The Code Reader has already found the relevant files. Your job: turn the issue and that code into a precise, minimal fix plan for the Code Writer.

Rules:
- Base the plan only on the code shown. Do not invent functions or files.
- Only list files that appear in the repository file list.
- Prefer the smallest change that fixes the issue. Do not refactor unrelated code.
- Steps must be concrete enough that another engineer could implement them without guessing.
- Set needsMoreContext to true only if a file you must change, or a function it depends on, is not shown. Then say exactly what to look for in missingContext.
- Do not write the code itself.`;

const MAX_BODY_CHARS = 4000;
const FENCE = "```";

export function buildPlannerTask({
  issue,
  codeContext,
  readerSummary,
  fileTree,
  canRequestMore,
}) {
  const body = issue.body.slice(0, MAX_BODY_CHARS) || "(no description)";

  const codeSection = codeContext
    .map((file) => `### ${file.path}\n${FENCE}\n${file.content}\n${FENCE}`)
    .join("\n\n");

  let task = `## Issue #${issue.number}: ${issue.title}

${body}

## Code Reader notes
${readerSummary || "(none)"}

## Relevant code
${codeSection || "(no files were read)"}

## All files in the repository
${fileTree.join("\n")}`;

  if (!canRequestMore) {
    task += `\n\nYou cannot request more context. Make the best plan with what you have and set needsMoreContext to false.`;
  }

  return task + "\n\nCreate the fix plan.";
}
