import fs from "node:fs/promises";
import path from "node:path";

function countOccurrences(text, search) {
  let count = 0;
  let index = text.indexOf(search);
  while (index !== -1) {
    count++;
    index = text.indexOf(search, index + search.length);
  }
  return count;
}

function toLF(text) {
  return text.replace(/\r\n/g, "\n");
}

export async function applyEdits(repoPath, edits) {
  const repoRoot = path.resolve(repoPath);
  const pending = new Map(); // full path -> new content (always "\n")
  const lineEndings = new Map(); // full path -> original line ending
  const errors = [];

  // Phase A: check every edit in memory, write nothing yet
  for (let i = 0; i < edits.length; i++) {
    const edit = edits[i];
    const label = `Edit ${i + 1} (${edit.path})`;
    const fullPath = path.resolve(repoRoot, edit.path);
    const oldText = toLF(edit.oldText);
    const newText = toLF(edit.newText);

    if (!fullPath.startsWith(repoRoot + path.sep)) {
      errors.push(`${label}: path is outside the repository.`);
      continue;
    }

    let current = pending.get(fullPath);
    if (current === undefined) {
      try {
        const raw = await fs.readFile(fullPath, "utf-8");
        lineEndings.set(fullPath, raw.includes("\r\n") ? "\r\n" : "\n");
        current = toLF(raw);
      } catch {
        current = null; // file does not exist
      }
    }

    if (oldText === "") {
      if (current !== null) {
        errors.push(`${label}: file already exists. Use oldText to modify it.`);
        continue;
      }
      pending.set(fullPath, newText);
      continue;
    }

    if (current === null) {
      errors.push(`${label}: file does not exist.`);
      continue;
    }

    const count = countOccurrences(current, oldText);
    if (count === 0) {
      errors.push(
        `${label}: oldText was not found. Copy it exactly from the current file.`,
      );
      continue;
    }
    if (count > 1) {
      errors.push(
        `${label}: oldText appears ${count} times. Include more surrounding lines so it is unique.`,
      );
      continue;
    }

    pending.set(
      fullPath,
      current.replace(oldText, () => newText),
    );
  }

  if (errors.length > 0) {
    return { applied: false, errors, changedFiles: [] };
  }

  // Phase B: write to disk, restoring each file's original line ending
  for (const [fullPath, content] of pending) {
    const eol = lineEndings.get(fullPath) ?? "\n";
    const output = eol === "\r\n" ? content.replace(/\n/g, "\r\n") : content;
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, output, "utf-8");
  }

  const changedFiles = [...pending.keys()].map((p) =>
    path.relative(repoRoot, p).split(path.sep).join("/"),
  );
  return { applied: true, errors: [], changedFiles };
}
