import { runCommand } from "./runCommand.js";

// Fails fast if Docker is not running, before any LLM call is made
export async function checkDocker() {
  const result = await runCommand("docker", ["info"], { timeoutMs: 15000 });

  if (result.exitCode !== 0 || result.timedOut) {
    throw new Error(
      "Docker is not running. Start Docker Desktop, wait for 'Engine running', then try again.",
    );
  }
}
