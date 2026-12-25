import { installDependencies, runIssueTest } from "../sandbox/testRunner.js";

const MAX_FEEDBACK_OUTPUT = 3000;

export async function checkTest(state) {
  console.log("🔴 Check Test: running the new test on the original code");

  const install = await installDependencies(state.repoPath);
  if (install.status === "failed" || install.status === "timeout") {
    return {
      testCheckResult: "error",
      testFeedback: "",
      logs: [`check test: install ${install.status}`],
    };
  }

  const result = await runIssueTest(state.repoPath, state.issueTestPath);
  const tail = result.output.slice(-MAX_FEEDBACK_OUTPUT);

  if (result.status === "pass") {
    console.log(
      "   ❌ Test PASSED on the original code, so it does not catch the bug",
    );
    return {
      testCheckResult: "bad_test",
      testFeedback: `Your test PASSED on the original code, so it does not detect the bug.\nTest output:\n${tail}`,
      logs: ["check test: passed on original code (bad test)"],
    };
  }

  if (result.status === "broken") {
    console.log("   ❌ Test is broken (it could not run properly)");
    return {
      testCheckResult: "bad_test",
      testFeedback: `Your test could not run properly (import error, syntax error or timeout).\nTest output:\n${tail}`,
      logs: ["check test: broken test"],
    };
  }

  console.log("   ✅ Test FAILED on the original code, so it catches the bug");
  return {
    testCheckResult: "red",
    testFeedback: "",
    logs: ["check test: red on original code"],
  };
}
