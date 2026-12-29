import {
  installDependencies,
  runIssueTest,
} from "../src/sandbox/testRunner.js";

const repo = "workspace/ahanjaiswal0209-blip__Issue-to-pr-Agent";
const testPath = "agent-tests/issue-3.test.mjs";

const install = await installDependencies(repo);
console.log("INSTALL:", install.status);
if (install.status !== "ok") console.log(install.output.slice(-1500));

const result = await runIssueTest(repo, testPath);
console.log("TEST STATUS:", result.status);
console.log("TEST OUTPUT:\n" + result.output.slice(-3000));
