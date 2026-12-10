import fs from "node:fs/promises";
import path from "node:path";
import { simpleGit } from "simple-git";
import { config } from "../config.js";

export async function cloneRepo({ owner, repo }) {
  const repoPath = path.resolve(config.workspaceDir, `${owner}__${repo}`);

  await fs.rm(repoPath, { recursive: true, force: true });
  await fs.mkdir(config.workspaceDir, { recursive: true });

  const repoUrl = `https://github.com/${owner}/${repo}.git`;
  await simpleGit().clone(repoUrl, repoPath, ["--depth", "1"]);

  return repoPath;
}
