export function parseIssueUrl(issueUrl) {
  let url;
  try {
    url = new URL(issueUrl);
  } catch {
    throw new Error(`Invalid URL: ${issueUrl}`);
  }

  if (url.hostname !== "github.com") {
    throw new Error("Sirf github.com ke URLs supported hain");
  }

  const [owner, repo, type, number] = url.pathname.split("/").filter(Boolean);

  if (type !== "issues" || !number || isNaN(Number(number))) {
    throw new Error("URL format: github.com/owner/repo/issues/123");
  }

  return { owner, repo, issueNumber: Number(number) };
}
