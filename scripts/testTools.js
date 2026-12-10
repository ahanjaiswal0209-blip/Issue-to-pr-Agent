import { createReadFileTool } from "../src/tools/readFile.js";

const readFile = createReadFileTool("workspace/expressjs__express");

console.log(
  (await readFile.invoke({ filePath: "package.json" })).slice(0, 200),
);
console.log(await readFile.invoke({ filePath: "../../.env" }));
console.log(await readFile.invoke({ filePath: "nahi-hai.js" }));
