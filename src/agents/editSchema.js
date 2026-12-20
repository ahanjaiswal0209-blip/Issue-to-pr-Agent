import { z } from "zod";

export const EditsSchema = z.object({
  edits: z
    .array(
      z.object({
        path: z.string().describe("File path relative to the repo root"),
        oldText: z
          .string()
          .describe(
            "Exact text copied from the current file, including spaces and line breaks. It must appear exactly once in the file. Use an empty string only when creating a new file.",
          ),
        newText: z
          .string()
          .describe(
            "Text that replaces oldText, or the full content of a new file",
          ),
      }),
    )
    .describe("All edits needed to implement the plan"),
  summary: z
    .string()
    .describe("One or two sentences describing what was changed and why"),
});
