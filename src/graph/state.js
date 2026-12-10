import { Annotation } from "@langchain/langgraph";

export const AgentState = Annotation.Root({
  // Phase 1 se aayega
  issue: Annotation(),
  repoPath: Annotation(),
  fileTree: Annotation(),

  // Agents bharenge
  codeContext: Annotation(),
  plan: Annotation(),
  patch: Annotation(),
  tests: Annotation(),
  testResult: Annotation(),
  prUrl: Annotation(),

  // Retry counter
  attempts: Annotation({
    reducer: (oldValue, newValue) => newValue,
    default: () => 0,
  }),

  // Har agent ka log, jodte jaayenge
  logs: Annotation({
    reducer: (oldLogs, newLogs) => oldLogs.concat(newLogs),
    default: () => [],
  }),
});
