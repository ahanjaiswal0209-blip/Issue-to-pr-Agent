import { randomUUID } from "node:crypto";
import readline from "node:readline/promises";
import { Command } from "@langchain/langgraph";
import { prepareRun } from "./prepareRun.js";
import { buildGraph } from "./graph/buildGraph.js";

// Asks a question in the terminal and waits for the answer
async function askHuman(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return await rl.question(question);
  } finally {
    rl.close();
  }
}

// Returns the data passed to interrupt(), or null if the graph is not paused
function getPendingInterrupt(snapshot) {
  for (const task of snapshot.tasks) {
    if (task.interrupts && task.interrupts.length > 0) {
      return task.interrupts[0].value;
    }
  }
  return null;
}

function printApprovalRequest(request) {
  console.log("\n================ APPROVAL NEEDED ================");
  console.log(`Issue: ${request.issueTitle}`);
  console.log(`Test result: ${request.testResult}`);
  console.log(`Verified: ${request.verified}`);
  if (!request.verified) {
    console.log(
      "⚠️  The fix is NOT verified by a red -> green test. Review carefully.",
    );
  }
  console.log("\nPatch:\n" + request.patch);
  console.log("=================================================\n");
}

function printResult(state) {
  console.log("\n📋 Logs:", state.logs);
  console.log("🔁 Attempts:", state.attempts);
  console.log(
    "📂 Context files:",
    state.codeContext.map((file) => file.path),
  );
  console.log("📝 Reader summary:", state.readerSummary);
  console.log("🧠 Plan:", JSON.stringify(state.plan, null, 2));
  console.log("📝 Writer summary:", state.writerSummary);
  console.log("🧪 Test result:", state.testResult);
  console.log(
    `🎯 Issue test: ${state.issueTestCheck} (${state.testCheckResult})`,
  );
  console.log("✅ Verified:", state.verified);
  console.log("✋ Approved:", state.approved);
  console.log("🔗 PR:", state.prUrl || "(no PR opened)");
}

async function main() {
  const issueUrl = process.argv[2];
  if (!issueUrl) {
    console.error("Usage: node src/index.js <github-issue-url>");
    process.exit(1);
  }

  await checkDocker();
  const { issue, repoPath, fileTree } = await prepareRun(issueUrl);
  console.log(`\n🎯 Issue: ${issue.title}\n`);

  const graph = buildGraph();
  // One thread_id = one run. The checkpointer saves this run's state under this id.
  const runConfig = { configurable: { thread_id: randomUUID() } };

  // 1. Run until the end, or until interrupt() pauses the graph
  await graph.invoke({ issue, repoPath, fileTree }, runConfig);

  // 2. If paused, show the patch, ask the human, and resume with the answer
  let snapshot = await graph.getState(runConfig);
  const request = getPendingInterrupt(snapshot);
  if (request) {
    printApprovalRequest(request);
    const answer = await askHuman(`${request.question} `);
    await graph.invoke(new Command({ resume: answer }), runConfig);
    snapshot = await graph.getState(runConfig);
  }

  printResult(snapshot.values);
}

main().catch((error) => {
  console.error("\n❌ Run failed:", error.message);
  process.exit(1);
});
