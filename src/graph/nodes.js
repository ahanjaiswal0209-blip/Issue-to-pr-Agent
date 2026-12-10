export async function codeReader(state) {
  console.log("📖 Code Reader: files padh raha hoon");
    return {
    codeContext: [{ path: "dummy.js", content: "dummy code" }],
    researchRounds: state.researchRounds + 1,
    logs: ["reader done"],
  };

export async function planner(state) {
  console.log("🧠 Planner: plan bana raha hoon");
  return {
    plan: { steps: ["dummy step"], complexity: "simple" },
    logs: ["planner done"],
  };
}

export async function codeWriter(state) {
  console.log(`✍️  Code Writer: attempt ${state.attempts + 1}`);
  return { patch: "dummy patch", logs: ["writer done"] };
}

export async function testWriter(state) {
  console.log("🧪 Test Writer: tests likh raha hoon");
  return { tests: "dummy tests", logs: ["test writer done"] };
}

export async function runTests(state) {
  const attempts = state.attempts + 1;
  const passed = attempts >= 2; // fake: 1st fail, 2nd pass
  console.log(`🏃 Run Tests: ${passed ? "PASS ✅" : "FAIL ❌"}`);
  return {
    attempts,
    testResult: passed ? "pass" : "fail",
    logs: [`tests ${passed ? "passed" : "failed"}`],
  };
}

export async function prOpener(state) {
  console.log("🚀 PR Opener: PR khol raha hoon");
  return { prUrl: "https://github.com/dummy/pr/1", logs: ["pr opened"] };
}
