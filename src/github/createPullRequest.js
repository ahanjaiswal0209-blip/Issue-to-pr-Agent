import { Octokit } from "@octokit/rest";
import { config } from "../config.js";

// A separate client with the WRITE token, used only for opening PRs
const writeClient = new Octokit({ auth: config.githubWriteToken });

export async function createPullRequest({
  owner,
  repo,
  head,
  title,
  body,
  draft,
}) {
  // Find the repo's default branch (main, master, ...) instead of guessing
  const { data: repoInfo } = await writeClient.repos.get({ owner, repo });

  const { data: pr } = await writeClient.pulls.create({
    owner,
    repo,
    head,
    base: repoInfo.default_branch,
    title,
    body,
    draft,
  });

  return pr.html_url;
}
