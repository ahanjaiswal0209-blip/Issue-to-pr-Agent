import { StateGraph, START, END, MemorySaver } from "@langchain/langgraph";
import { AgentState } from "./state.js";
import * as nodes from "./nodes.js";
import { codeReader } from "../agents/codeReader.js";
import { planner } from "../agents/planner.js";
import { testWriter } from "../agents/testWriter.js";
import { checkTest } from "../agents/checkTest.js";
import { codeWriter } from "../agents/codeWriter.js";
import { runTests } from "../agents/runTests.js";
import { humanApproval } from "./humanApproval.js";
import {
  routeAfterPlanner,
  routeAfterCheckTest,
  routeAfterTests,
  routeAfterApproval,
} from "./routers.js";

import { prOpener } from "./prOpener.js";

export function buildGraph() {
  const workflow = new StateGraph(AgentState)
    .addNode("code_reader", codeReader)
    .addNode("planner", planner)
    .addNode("test_writer", testWriter)
    .addNode("check_test", checkTest)
    .addNode("code_writer", codeWriter)
    .addNode("run_tests", runTests)
    .addNode("human_approval", humanApproval)
    .addNode("pr_opener", prOpener) // pehle: nodes.prOpener (dummy)
    .addEdge(START, "code_reader")
    .addEdge("code_reader", "planner")
    .addEdge("test_writer", "check_test")
    .addEdge("code_writer", "run_tests")
    .addEdge("pr_opener", END)
    .addConditionalEdges("planner", routeAfterPlanner, {
      ready: "test_writer",
      need_context: "code_reader",
    })
    .addConditionalEdges("check_test", routeAfterCheckTest, {
      red: "code_writer",
      rewrite: "test_writer",
      unverified: "code_writer",
      give_up: END,
    })
    .addConditionalEdges("run_tests", routeAfterTests, {
      pass: "human_approval",
      retry: "code_writer",
      give_up: END,
    })
    .addConditionalEdges("human_approval", routeAfterApproval, {
      approved: "pr_opener",
      rejected: END,
    });

  // The checkpointer saves state after every node, so the graph can pause and resume
  return workflow.compile({ checkpointer: new MemorySaver() });
}
