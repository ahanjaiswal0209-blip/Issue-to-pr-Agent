import { interrupt } from "@langchain/langgraph";

export async function humanApproval(state) {
  // Pause the graph and send this data to the caller (index.js).
  // When the graph is resumed, interrupt() returns the human's answer.
  const answer = interrupt({
    question: "Open a pull request with this patch? (y/n)",
    issueTitle: state.issue.title,
    testResult: state.testResult,
    verified: state.verified,
    patch: state.patch,
  });

  const approved = String(answer).trim().toLowerCase() === "y";
  console.log(
    approved ? "✅ Human Approval: approved" : "❌ Human Approval: rejected",
  );

  return {
    approved,
    logs: [`human approval: ${approved ? "approved" : "rejected"}`],
  };
}
