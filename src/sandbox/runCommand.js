import { spawn } from "node:child_process";

const MAX_OUTPUT_CHARS = 20000;

export function runCommand(command, args, { timeoutMs = 120000 } = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { shell: false });

    let output = "";
    let timedOut = false;

    function collect(chunk) {
      output += chunk.toString();
      if (output.length > MAX_OUTPUT_CHARS * 2) {
        output = output.slice(-MAX_OUTPUT_CHARS); // keep the latest part
      }
    }
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: -1,
        output: `Failed to start: ${err.message}`,
        timedOut: false,
      });
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        exitCode: code ?? -1,
        output: output.slice(-MAX_OUTPUT_CHARS),
        timedOut,
      });
    });
  });
}
