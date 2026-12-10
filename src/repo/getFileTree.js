import fs from "node:fs/promises";
import path from "node:path";

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
]);
const IGNORED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".ico",
  ".svg",
  ".woff",
  ".woff2",
  ".lock",
]);

const IGNORED_FILES = new Set([
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
]);
const MAX_FILES = 500;

export async function getFileTree(rootPath) {
  const files = [];

  async function walk(currentDir) {
    if (files.length >= MAX_FILES) return;

    const entries = await fs.readdir(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      if (files.length >= MAX_FILES) return;
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) await walk(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (!IGNORED_EXTENSIONS.has(ext) && !IGNORED_FILES.has(entry.name)) {
          files.push(
            path.relative(rootPath, fullPath).split(path.sep).join("/"),
          );
        }
      }
    }
  }

  await walk(rootPath);
  return files;
}
