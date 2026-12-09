import { parseIssueUrl } from "./github/parseIssueUrl.js";
import { fetchIssue } from "./github/fetchIssue.js";
import { cloneRepo } from "./github/cloneRepo.js";
import { getFileTree } from "./repo/getFileTree.js";

const parsed = parseIssueUrl("https://github.com/expressjs/express/issues/1");
const issue = await fetchIssue(parsed);
console.log(issue);

const repoPath = await cloneRepo(parsed);
console.log("Cloned at:", repoPath);

const files = await getFileTree(repoPath);
console.log(`Total files: ${files.length}`);
console.log(files.slice(0, 20));
