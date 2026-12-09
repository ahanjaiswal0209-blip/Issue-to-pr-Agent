import { parseIssueUrl } from "./github/parseIssueUrl.js";
import { fetchIssue } from "./github/fetchIssue.js";

const parsed = parseIssueUrl("https://github.com/expressjs/express/issues/1");
const issue = await fetchIssue(parsed);
console.log(issue);
