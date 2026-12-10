import fs from "node:fs/promises";
import path from "node:path";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getFileTree } from "../repo/getFileTree.js";

const MAX_RESULTS = 30;
const MAX_LINE_LENGTH = 200;

export function createSearchCodeTool(repoPath) {
  const repoRoot = path.resolve(repoPath);

  return tool(
    async ({ query }) => {
      const needle = query.toLowerCase();
      const files = await getFileTree(repoRoot);
      const matches = [];

      for (const relPath of files) {
        if (matches.length >= MAX_RESULTS) break;

        let content;
        try {
          content = await fs.readFile(path.join(repoRoot, relPath), "utf-8");
        } catch {
          continue;
        }

        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].toLowerCase().includes(needle)) {
            const text = lines[i].trim().slice(0, MAX_LINE_LENGTH);
            matches.push(`${relPath}:${i + 1}: ${text}`);
            if (matches.length >= MAX_RESULTS) break;
          }
        }
      }

      if (matches.length === 0) return `No matches found for "${query}".`;
      return matches.join("\n");
    },
    {
      name: "search_code",
      description:
        "Search all files in the repository for a text. Returns matching lines as 'path:lineNumber: line'. Use it to find where a function, error message or keyword appears.",
      schema: z.object({
        query: z
          .string()
          .min(2)
          .describe(
            "Text to search for, e.g. a function name or error message",
          ),
      }),
    },
  );
}
