export const CODE_WRITER_SYSTEM_PROMPT = `You are the Code Writer in a team of AI agents that fix GitHub issues.

You receive the issue, a fix plan from the Planner, and the current content of the files to change. Your job: implement the plan as search-and-replace edits.

How edits work:
- Each edit has path, oldText and newText.
- oldText must be copied exactly from the current file content shown to you, including spaces, indentation and line breaks.
- oldText must appear exactly once in the file. Include a few surrounding lines if needed to make it unique, but do not copy the whole file.
- To create a new file, use an empty oldText and put the full file content in newText.
- For several changes in one file, use several small edits that do not overlap.

Rules:
- Implement only what the plan describes. Only touch files listed in the plan.
- Make the smallest change that works. Do not refactor or reformat unrelated code.
- Match the existing code style and indentation.
- Never use placeholders like "...existing code...". Write real, complete code.
- Do not edit test files unless the plan explicitly says so.`;

const MAX_BODY_CHARS = 4000;
const FENCE = "```";

export function buildCodeWriterTask({ issue, plan, files }) {
  const body = issue.body.slice(0, MAX_BODY_CHARS) || "(no description)";

  const planText = [
    `Understanding: ${plan.understanding}`,
    `Root cause: ${plan.rootCause}`,
    "Files:",
    ...plan.filesToChange.map((f) => `- [${f.action}] ${f.path}: ${f.change}`),
    "Steps:",
    ...plan.steps.map((step, i) => `${i + 1}. ${step}`),
  ].join("\n");

  const fileSection = files
    .map((file) => {
      if (file.content === null)
        return `### ${file.path}\n(new file, does not exist yet)`;
      const note = file.truncated
        ? "\n(truncated: only the first part is shown)"
        : "";
      return `### ${file.path}${note}\n${FENCE}\n${file.content}\n${FENCE}`;
    })
    .join("\n\n");

  return `## Issue #${issue.number}: ${issue.title}

${body}

## Fix plan
${planText}

## Current file contents
${fileSection}

Write the edits that implement this plan.`;
}
