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

export async function applyEdits(repoPath, edits) {
  const repoRoot = path.resolve(repoPath);
  const pending = new Map(); // full path -> new file content
  const errors = [];

  // Phase A: check every edit in memory, write nothing yet
  for (let i = 0; i < edits.length; i++) {
    const edit = edits[i];
    const label = `Edit ${i + 1} (${edit.path})`;
    const fullPath = path.resolve(repoRoot, edit.path);

    if (!fullPath.startsWith(repoRoot + path.sep)) {
      errors.push(`${label}: path is outside the repository.`);
      continue;
    }

    let current = pending.get(fullPath);
    if (current === undefined) {
      try {
        current = await fs.readFile(fullPath, "utf-8");
      } catch {
        current = null; // file does not exist
      }
    }

    if (edit.oldText === "") {
      if (current !== null) {
        errors.push(`${label}: file already exists. Use oldText to modify it.`);
        continue;
      }
      pending.set(fullPath, edit.newText);
      continue;
    }

    if (current === null) {
      errors.push(`${label}: file does not exist.`);
      continue;
    }

    const count = countOccurrences(current, edit.oldText);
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
      current.replace(edit.oldText, () => edit.newText),
    );
  }

  // If anything failed, write nothing
  if (errors.length > 0) {
    return { applied: false, errors, changedFiles: [] };
  }

  // Phase B: every edit is valid, now write to disk
  for (const [fullPath, content] of pending) {
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, content, "utf-8");
  }

  const changedFiles = [...pending.keys()].map((p) =>
    path.relative(repoRoot, p).split(path.sep).join("/"),
  );
  return { applied: true, errors: [], changedFiles };
}
