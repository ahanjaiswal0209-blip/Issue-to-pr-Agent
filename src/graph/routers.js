const MAX_ATTEMPTS = 3;

export function routeAfterPlanner(state) {
  // TODO(phase-3): research rounds ki limit, warna infinite loop ho sakta hai
  return state.plan.complexity === "complex" ? "complex" : "simple";
}

export function routeAfterTests(state) {
  if (state.testResult === "pass") return "pass";
  if (state.attempts >= MAX_ATTEMPTS) return "give_up";
  return "retry";
}

const MAX_RESEARCH_ROUNDS = 2;

export function routeAfterPlanner(state) {
  const wantsMore = state.plan.complexity === "complex";
  if (wantsMore && state.researchRounds < MAX_RESEARCH_ROUNDS) return "complex";
  return "simple";
}
