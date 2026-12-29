import path from "node:path";
import { simpleGit } from "simple-git";
import { config } from "../config.js";

export function assertInsideWorkspace(repoPath) {
  const workspaceRoot = path.resolve(config.workspaceDir);
  const target = path.resolve(repoPath);
  if (!target.startsWith(workspaceRoot + path.sep)) {
    throw new Error(
      `Refusing to run git commands outside the workspace: ${target}`,
    );
  }
}

export async function resetWorkspace(repoPath, { keep = [] } = {}) {
  assertInsideWorkspace(repoPath);
  const git = simpleGit(repoPath);
  await git.raw(["reset", "--hard", "HEAD"]); // undo changes to tracked files

  const excludeArgs = keep.flatMap((p) => ["-e", p]);
  await git.raw(["clean", "-fd", ...excludeArgs]); // delete new files, except the kept ones
}

export async function getDiff(repoPath) {
  assertInsideWorkspace(repoPath);
  const git = simpleGit(repoPath);
  await git.add(["-A"]); // stage everything, including new files
  return git.diff(["--cached"]); // show what is staged
}
