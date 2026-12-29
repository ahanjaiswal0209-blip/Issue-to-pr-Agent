import {
  installDependencies,
  runRepoTests,
  runIssueTest,
} from "../sandbox/testRunner.js";

const MAX_OUTPUT_FOR_STATE = 4000;

export async function runTests(state) {
  const attempts = state.attempts + 1;
  console.log(`🏃 Run Tests: attempt ${attempts}`);

  // 1. Install dependencies (internet on, scripts off)
  const install = await installDependencies(state.repoPath);
  console.log(`   📦 install: ${install.status}`);
  if (install.status === "failed" || install.status === "timeout") {
    return {
      attempts,
      testResult: "error",
      verified: false,
      testOutput: `Dependency install ${install.status}:\n${install.output.slice(-MAX_OUTPUT_FOR_STATE)}`,
      logs: [`tests: install ${install.status}`],
    };
  }

  // 2. The repo's own tests (regression)
  const repo = await runRepoTests(state.repoPath);
  console.log(`   🧪 repo tests: ${repo.status}`);

  // 3. Our issue test, only if it was proven to fail on the original code
  const useIssueTest = state.testCheckResult === "red";
  let issue = null;
  if (useIssueTest) {
    issue = await runIssueTest(state.repoPath, state.issueTestPath);
    console.log(`   🎯 issue test: ${issue.status}`);
  }

  // 4. Combine
  const repoFailed = repo.status === "fail" || repo.status === "timeout";
  const issueFailed = useIssueTest && issue.status !== "pass";

  let testResult;
  if (repoFailed || issueFailed) testResult = "fail";
  else if (useIssueTest) testResult = "pass";
  else if (repo.status === "pass") testResult = "pass";
  else testResult = "no_tests";

  const output = [
    `Repo tests (${repo.status}):\n${repo.output.slice(-2000)}`,
    issue ? `Issue test (${issue.status}):\n${issue.output.slice(-2000)}` : "",
  ].join("\n\n");

  return {
    attempts,
    testResult,
    verified: testResult === "pass" && useIssueTest,
    testOutput: output.slice(-MAX_OUTPUT_FOR_STATE),
    logs: [
      `tests: repo ${repo.status}, issue ${issue ? issue.status : "none"} -> ${testResult}`,
    ],
  };
}
