import { octokit } from "./client.js";

export async function fetchIssue({ owner, repo, issueNumber }) {
  const { data } = await octokit.rest.issues.get({
    owner,
    repo,
    issue_number: issueNumber,
  });

  if (data.pull_request) {
    throw new Error(`#${issueNumber} ek Pull Request hai, issue nahi`);
  }

  return {
    number: data.number,
    title: data.title,
    body: data.body || "",
    state: data.state,
    labels: data.labels.map((label) => label.name),
    url: data.html_url,
  };
}
