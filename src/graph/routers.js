const MAX_ATTEMPTS = 3;
export const MAX_RESEARCH_ROUNDS = 2;

export function routeAfterPlanner(state) {
  const wantsMore = state.plan.complexity === "complex";
  if (wantsMore && state.researchRounds < MAX_RESEARCH_ROUNDS) return "complex";
  return "simple";
}

export function routeAfterTests(state) {
  if (state.testResult === "pass") return "pass";
  if (state.attempts >= MAX_ATTEMPTS) return "give_up";
  return "retry";
}
