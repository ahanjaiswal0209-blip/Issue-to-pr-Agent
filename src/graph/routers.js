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
