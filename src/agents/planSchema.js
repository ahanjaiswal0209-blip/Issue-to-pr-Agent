import { z } from "zod";

export const PlanSchema = z.object({
  understanding: z
    .string()
    .describe("One or two sentences restating the problem in your own words"),
  rootCause: z
    .string()
    .describe(
      "Why the bug happens or what is missing, based on the code you read",
    ),
  filesToChange: z
    .array(
      z.object({
        action: z
          .enum(["modify", "create"])
          .describe("modify = edit an existing file, create = add a new file"),
        path: z
          .string()
          .describe(
            "File path relative to the repo root, exactly as in the file list",
          ),
        change: z
          .string()
          .describe("What to change in this file, in plain words"),
      }),
    )
    .describe("Files that must be edited or created. Usually 1 to 3."),
  steps: z
    .array(z.string())
    .describe("Ordered implementation steps for the Code Writer"),
  needsMoreContext: z
    .boolean()
    .describe(
      "True only if a reliable plan is impossible without reading more files",
    ),
  missingContext: z
    .string()
    .describe(
      "If needsMoreContext is true, what to look for next. Otherwise an empty string.",
    ),
});
