import { prepareRun } from "./prepareRun.js";
import { buildGraph } from "./graph/buildGraph.js";

const issueUrl = process.argv[2];

if (!issueUrl) {
  console.error("Usage: node src/index.js <github-issue-url>");
  process.exit(1);
}

try {
  const { issue, repoPath, fileTree } = await prepareRun(issueUrl);
  console.log(`\n🎯 Issue: ${issue.title}\n`);

  const graph = buildGraph();
  const finalState = await graph.invoke({ issue, repoPath, fileTree });

  console.log("\n📋 Logs:", finalState.logs);
  console.log("🔁 Attempts:", finalState.attempts);
  console.log("🔗 PR:", finalState.prUrl);
  console.log(
    "📂 Context files:",
    finalState.codeContext.map((f) => f.path),
  );
  console.log("📝 Reader summary:", finalState.readerSummary);
  console.log("🧠 Plan:", JSON.stringify(finalState.plan, null, 2));
  console.log("📝 Writer summary:", finalState.writerSummary);
  console.log("🩹 Patch:\n" + finalState.patch);
  console.log("🧪 Test result:", finalState.testResult);
  console.log(
    "🎯 Issue test:",
    finalState.issueTestCheck,
    `(${finalState.testCheckResult})`,
  );
  console.log("✅ Verified:", finalState.verified);
} catch (err) {
  console.error("❌", err.message);
  process.exit(1);
}
