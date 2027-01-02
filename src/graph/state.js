import { Annotation } from "@langchain/langgraph";

export const AgentState = Annotation.Root({
  // Phase 1 se aayega
  issue: Annotation(),
  repoPath: Annotation(),
  fileTree: Annotation(),

  // Agents bharenge
  codeContext: Annotation({
    reducer: (oldFiles, newFiles) => {
      const byPath = new Map(oldFiles.map((f) => [f.path, f]));
      for (const file of newFiles) byPath.set(file.path, file);
      return [...byPath.values()];
    },
    default: () => [],
  }),
  readerSummary: Annotation(),
  researchRounds: Annotation({
    reducer: (oldValue, newValue) => newValue,
    default: () => 0,
  }),

  plan: Annotation(),
  patch: Annotation(),
  writerSummary: Annotation(),
  tests: Annotation(),
  verified: Annotation(),
  issueTestPath: Annotation(),
  issueTestCheck: Annotation(),
  testFeedback: Annotation(),
  testCheckResult: Annotation(),
  testWriterRounds: Annotation({
    reducer: (oldValue, newValue) => newValue,
    default: () => 0,
  }),
  testResult: Annotation(),
  testOutput: Annotation(),
  approved: Annotation({
    reducer: (current, update) => update,
    default: () => false,
  }),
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
