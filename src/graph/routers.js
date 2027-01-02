const MAX_ATTEMPTS = 3;
export const MAX_RESEARCH_ROUNDS = 2;

export function routeAfterPlanner(state) {
  if (
    state.plan.needsMoreContext &&
    state.researchRounds < MAX_RESEARCH_ROUNDS
  ) {
    return "need_context";
  }
  return "ready";
}

export const MAX_TEST_WRITER_ROUNDS = 3;

export function routeAfterCheckTest(state) {
  if (state.testCheckResult === "red") return "red";
  if (state.testCheckResult === "error") return "give_up";
  if (state.testWriterRounds < MAX_TEST_WRITER_ROUNDS) return "rewrite";
  return "unverified";
}

export function routeAfterTests(state) {
  if (state.testResult === "pass") return "pass";
  // Nothing failed, but nothing was proven either: state.verified stays false
  if (state.testResult === "no_tests") return "pass";
  // Dependency install failed, so another code attempt cannot help
  if (state.testResult === "error") return "give_up";
  if (state.attempts >= MAX_ATTEMPTS) return "give_up";
  return "retry";
}

export function routeAfterApproval(state) {
  return state.approved === true ? "approved" : "rejected";
}
