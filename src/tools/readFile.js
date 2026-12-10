import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const MAX_CHARS = 20000;

export function createReadFileTool(repoPath) {
  const repoRoot = path.resolve(repoPath);

  return tool(
    async ({ filePath }) => {
      const fullPath = path.resolve(repoRoot, filePath);

      if (!fullPath.startsWith(repoRoot + path.sep)) {
        return `ERROR: ${filePath} is outside the repository. Access denied.`;
      }

      try {
        const content = await fs.readFile(fullPath, "utf-8");
        if (content.length > MAX_CHARS) {
          return (
            content.slice(0, MAX_CHARS) +
            `\n\n...[TRUNCATED: file has ${content.length} chars]`
          );
        }
        return content;
      } catch {
        return `ERROR: ${filePath} not found.`;
      }
    },
    {
      name: "read_file",
      description:
        "Read the contents of a file in the repository. Use a path relative to the repo root, e.g. 'lib/router.js'.",
      schema: z.object({
        filePath: z.string().describe("File path relative to the repo root"),
      }),
    },
  );
}
