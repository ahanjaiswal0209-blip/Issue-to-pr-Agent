import fs from "node:fs/promises";
import path from "node:path";

const MAX_WRITER_FILE_CHARS = 40000;

export async function loadFilesForPlan(repoPath, filesToChange) {
  const repoRoot = path.resolve(repoPath);
  const files = [];

  for (const file of filesToChange) {
    const fullPath = path.resolve(repoRoot, file.path);

    if (!fullPath.startsWith(repoRoot + path.sep)) {
      throw new Error(`Plan points outside the repository: ${file.path}`);
    }

    let content = null;
    try {
      content = await fs.readFile(fullPath, "utf-8");
    } catch {
      content = null; // file does not exist yet
    }

    let truncated = false;
    if (content !== null && content.length > MAX_WRITER_FILE_CHARS) {
      content = content.slice(0, MAX_WRITER_FILE_CHARS);
      truncated = true;
    }

    files.push({ path: file.path, content, truncated });
  }

  return files;
}
