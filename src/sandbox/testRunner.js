import fs from "node:fs/promises";
import path from "node:path";
import { runInSandbox } from "./runInSandbox.js";

const INSTALL_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const TEST_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes

async function fileExists(filePath) {
  return fs.access(filePath).then(
    () => true,
    () => false,
  );
}

async function readPackageJson(repoPath) {
  try {
    const raw = await fs.readFile(path.join(repoPath, "package.json"), "utf-8");
    return JSON.parse(raw);
  } catch {
    return null; // no package.json or invalid JSON
  }
}

export async function installDependencies(repoPath) {
  const pkg = await readPackageJson(repoPath);
  if (!pkg) return { status: "skipped", output: "No package.json found." };

  const hasLockFile = await fileExists(
    path.join(repoPath, "package-lock.json"),
  );
  const command = hasLockFile
    ? "npm ci --ignore-scripts --no-audit --no-fund"
    : "npm install --ignore-scripts --no-audit --no-fund";

  const result = await runInSandbox(repoPath, command, {
    network: true,
    timeoutMs: INSTALL_TIMEOUT_MS,
  });

  if (result.timedOut) return { status: "timeout", output: result.output };
  return {
    status: result.exitCode === 0 ? "ok" : "failed",
    output: result.output,
  };
}

export async function runRepoTests(repoPath) {
  const pkg = await readPackageJson(repoPath);
  const testScript = pkg?.scripts?.test;

  if (!testScript || testScript.includes("no test specified")) {
    return { status: "no_tests", output: "The repository has no test script." };
  }

  const result = await runInSandbox(repoPath, "CI=true npm test", {
    network: false,
    timeoutMs: TEST_TIMEOUT_MS,
  });

  if (result.timedOut) return { status: "timeout", output: result.output };
  return {
    status: result.exitCode === 0 ? "pass" : "fail",
    output: result.output,
  };
}
