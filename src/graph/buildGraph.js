import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "./state.js";
import * as nodes from "./nodes.js";
import { routeAfterPlanner, routeAfterTests } from "./routers.js";

import { codeReader } from "../agents/codeReader.js";
import { planner } from "../agents/planner.js";

export function buildGraph() {
  const workflow = new StateGraph(AgentState)
    // 1. Agents register karo
    .addNode("code_reader", codeReader)
    .addNode("planner", planner)
    .addNode("code_writer", nodes.codeWriter)
    .addNode("test_writer", nodes.testWriter)
    .addNode("run_tests", nodes.runTests)
    .addNode("pr_opener", nodes.prOpener)

    // 2. Seedhe raaste
    .addEdge(START, "code_reader")
    .addEdge("code_reader", "planner")
    .addEdge("code_writer", "test_writer")
    // TODO(phase-7): retry pe tests dobara likhne hain ya sirf code fix?
    .addEdge("test_writer", "run_tests")
    .addEdge("pr_opener", END)

    // 3. If-else raaste
    .addConditionalEdges("planner", routeAfterPlanner, {
      simple: "code_writer",
      complex: "code_reader",
    })
    .addConditionalEdges("run_tests", routeAfterTests, {
      pass: "pr_opener",
      retry: "code_writer",
      give_up: END,
    })
    .addConditionalEdges("planner", routeAfterPlanner, {
      ready: "code_writer",
      need_context: "code_reader",
    });

  return workflow.compile();
}
