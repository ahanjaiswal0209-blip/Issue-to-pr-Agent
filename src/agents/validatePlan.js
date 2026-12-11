export function validatePlan(plan, fileTree) {
  const existing = new Set(fileTree);
  const problems = [];

  for (const file of plan.filesToChange) {
    if (file.action === "modify" && !existing.has(file.path)) {
      problems.push(
        `"${file.path}" is marked modify but does not exist in the repository.`,
      );
    }
    if (file.action === "create" && existing.has(file.path)) {
      problems.push(
        `"${file.path}" is marked create but already exists. Use modify.`,
      );
    }
  }

  if (!plan.needsMoreContext && plan.filesToChange.length === 0) {
    problems.push("The plan changes no files.");
  }
  if (!plan.needsMoreContext && plan.steps.length === 0) {
    problems.push("The plan has no steps.");
  }

  return problems;
}
