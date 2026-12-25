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

export function routeAfterTests(state) {
  if (state.testResult === "pass" || state.testResult === "no_tests")
    return "pass";
  if (state.testResult === "error") return "give_up";
  if (state.attempts >= MAX_ATTEMPTS) return "give_up";
  return "retry";
}
