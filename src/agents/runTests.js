import { installDependencies, runRepoTests } from "../sandbox/testRunner.js";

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
      testOutput: `Dependency install ${install.status}:\n${install.output.slice(-MAX_OUTPUT_FOR_STATE)}`,
      logs: [`tests: install ${install.status}`],
    };
  }

  // 2. Run the repo's own tests (internet off)
  const tests = await runRepoTests(state.repoPath);
  console.log(`   🧪 tests: ${tests.status}`);

  const testResult = tests.status === "timeout" ? "fail" : tests.status;

  return {
    attempts,
    testResult,
    testOutput: tests.output.slice(-MAX_OUTPUT_FOR_STATE),
    logs: [`tests: ${tests.status}`],
  };
}
