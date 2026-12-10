import { parseIssueUrl } from "./github/parseIssueUrl.js";
import { fetchIssue } from "./github/fetchIssue.js";
import { cloneRepo } from "./github/cloneRepo.js";
import { getFileTree } from "./repo/getFileTree.js";

export async function prepareRun(issueUrl) {
  const parsed = parseIssueUrl(issueUrl);
  const issue = await fetchIssue(parsed);

  if (issue.state === "closed") {
    throw new Error(`Issue #${issue.number} already closed hai`);
  }

  const repoPath = await cloneRepo(parsed);
  const fileTree = await getFileTree(repoPath);

  return { issue, repoPath, fileTree };
}
