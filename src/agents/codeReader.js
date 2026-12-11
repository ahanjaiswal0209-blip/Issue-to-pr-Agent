import {
  SystemMessage,
  HumanMessage,
  ToolMessage,
} from "@langchain/core/messages";
import { getModel } from "../llm/getModel.js";
import { createReadFileTool } from "../tools/readFile.js";
import { createSearchCodeTool } from "../tools/searchCode.js";
import {
  CODE_READER_SYSTEM_PROMPT,
  buildCodeReaderTask,
} from "./codeReaderPrompt.js";

const MAX_TOOL_CALLS = 12;

export async function codeReader(state) {
  console.log(`📖 Code Reader: round ${state.researchRounds + 1}`);

  // 1. Give the model its tools
  const tools = [
    createSearchCodeTool(state.repoPath),
    createReadFileTool(state.repoPath),
  ];
  const toolsByName = Object.fromEntries(tools.map((t) => [t.name, t]));
  const model = getModel().bindTools(tools);

  // 2. Starting conversation
  const alreadyRead = state.codeContext.map((f) => f.path);
  const missingContext = state.plan?.needsMoreContext
    ? state.plan.missingContext
    : "";
  const messages = [
    new SystemMessage(CODE_READER_SYSTEM_PROMPT),
    new HumanMessage(
      buildCodeReaderTask({
        issue: state.issue,
        fileTree: state.fileTree,
        alreadyRead,
        missingContext,
      }),
    ),
  ];

  const filesRead = [];
  let toolCallCount = 0;
  let summary = "";

  // 3. ReAct loop: think -> act -> observe
  while (true) {
    const response = await model.invoke(messages);
    messages.push(response);

    const calls = response.tool_calls ?? [];
    if (calls.length === 0) {
      summary =
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);
      break;
    }
    if (toolCallCount >= MAX_TOOL_CALLS) {
      summary = "Stopped early: tool call limit reached.";
      break;
    }

    for (const call of calls) {
      toolCallCount++;
      console.log(`   🔧 ${call.name}(${JSON.stringify(call.args)})`);

      let result;
      try {
        const selected = toolsByName[call.name];
        result = selected
          ? await selected.invoke(call.args)
          : `ERROR: unknown tool ${call.name}`;
      } catch (err) {
        result = `ERROR: invalid tool input. ${err.message}`;
      }

      if (call.name === "read_file" && !result.startsWith("ERROR")) {
        filesRead.push({ path: call.args.filePath, content: result });
      }
      messages.push(
        new ToolMessage({ content: result, tool_call_id: call.id }),
      );
    }
  }

  // 4. Write our part back to the shared state
  return {
    codeContext: filesRead,
    readerSummary: summary,
    researchRounds: state.researchRounds + 1,
    logs: [
      `reader: read ${filesRead.length} files using ${toolCallCount} tool calls`,
    ],
  };
}
