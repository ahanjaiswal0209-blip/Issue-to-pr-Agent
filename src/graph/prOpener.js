import { parseIssueUrl } from "../github/parseIssueUrl.js";
import { createBranchAndCommit, pushBranch } from "../repo/git.js";
import { createPullRequest } from "../github/createPullRequest.js";
import { buildPrTitle, buildPrBody } from "../github/buildPrBody.js";
import { config } from "../config.js";

export async function prOpener(state) {
  console.log("🚀 PR Opener: committing, pushing and opening the pull request");

  const { owner, repo } = parseIssueUrl(state.issue.url);
  // A timestamp keeps the branch name unique, so a second run never clashes with the first
  const branchName = `agent/issue-${state.issue.number}-${Date.now()}`;
  const title = buildPrTitle(state);

  try {
    await createBranchAndCommit(state.repoPath, branchName, title);
    await pushBranch(state.repoPath, {
      owner,
      repo,
      branchName,
      token: config.githubWriteToken,
    });
    const prUrl = await createPullRequest({
      owner,
      repo,
      head: branchName,
      title,
      body: buildPrBody(state),
      draft: !state.verified,
    });

    console.log(
      `   🔗 ${prUrl}${state.verified ? "" : " (draft: not verified)"}`,
    );
    return { prUrl, logs: [`pr opened: ${prUrl}`] };
  } catch (error) {
    console.log(`   ❌ Could not open the PR: ${error.message}`);
    return { prUrl: "", logs: [`pr failed: ${error.message}`] };
  }
}
