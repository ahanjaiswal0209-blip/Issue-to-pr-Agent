import { prepareRun } from "./prepareRun.js";

const issueUrl = process.argv[2];

if (!issueUrl) {
  console.error("Usage: node src/index.js <github-issue-url>");
  process.exit(1);
}

try {
  const { issue, repoPath, fileTree } = await prepareRun(issueUrl);
  console.log("Issue:", issue.title);
  console.log("Repo at:", repoPath);
  console.log("Files:", fileTree.length);
} catch (err) {
  console.error("❌", err.message);
  process.exit(1);
}
