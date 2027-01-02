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

// Creates a new branch from the current changes and commits them
export async function createBranchAndCommit(repoPath, branchName, message) {
  assertInsideWorkspace(repoPath);
  const git = simpleGit(repoPath);

  await git.checkoutLocalBranch(branchName);
  await git.add(["-A", "--", ".", ":!node_modules"]);
  await git
    .addConfig("user.name", "issue-to-pr-agent")
    .addConfig("user.email", "issue-to-pr-agent@users.noreply.github.com");
  await git.commit(message);
}

// Pushes the current branch to GitHub using the write token.
// The token is used only for this one command and is never saved to disk.
export async function pushBranch(repoPath, { owner, repo, branchName, token }) {
  assertInsideWorkspace(repoPath);
  const git = simpleGit(repoPath);
  const remoteUrl = `https://x-access-token:${token}@github.com/${owner}/${repo}.git`;

  try {
    await git.push(remoteUrl, `HEAD:refs/heads/${branchName}`);
  } catch (error) {
    // Git errors often contain the URL, so hide the token before showing them
    const safeMessage = String(error.message).split(token).join("***");
    throw new Error(`git push failed: ${safeMessage}`);
  }
}
