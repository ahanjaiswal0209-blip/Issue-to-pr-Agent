import path from "node:path";
import { randomUUID } from "node:crypto";
import { runCommand } from "./runCommand.js";
import { assertInsideWorkspace } from "../repo/git.js";
import { config } from "../config.js";

export async function runInSandbox(
  repoPath,
  shellCommand,
  { network = false, timeoutMs = 120000 } = {},
) {
  assertInsideWorkspace(repoPath);

  const hostPath = path.resolve(repoPath);
  const containerName = `agent-sandbox-${randomUUID()}`;

  const args = [
    "run",
    "--rm", // delete the container when it stops
    "--name",
    containerName, // a name so we can kill it on timeout
    "--network",
    network ? "bridge" : "none", // no internet unless asked
    "--memory",
    "1g", // max 1 GB RAM
    "--cpus",
    "1", // max 1 CPU core
    "--pids-limit",
    "256", // max 256 processes
    "--user",
    "node", // not root
    "--cap-drop",
    "ALL", // remove special Linux powers
    "--security-opt",
    "no-new-privileges", // cannot gain more power later
    "-v",
    `${hostPath}:/repo`, // only the repo folder is visible
    "-w",
    "/repo", // start inside the repo folder
    config.sandboxImage,
    "sh",
    "-c",
    shellCommand,
  ];

  const result = await runCommand("docker", args, { timeoutMs });

  if (result.timedOut) {
    // Killing the docker client does not stop the container, so stop it explicitly
    await runCommand("docker", ["kill", containerName], { timeoutMs: 15000 });
  }

  return result;
}
