import { getModel } from "../src/llm/getModel.js";

const model = getModel();
const response = await model.invoke(
  "Reply in exactly 5 words: are you working?",
);
console.log("🤖", response.content);
