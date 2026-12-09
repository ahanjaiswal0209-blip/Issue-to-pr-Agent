import { parseIssueUrl } from "./github/parseIssueUrl.js";

const result = parseIssueUrl("https://github.com/expressjs/express/pulls/1");
console.log(result);
