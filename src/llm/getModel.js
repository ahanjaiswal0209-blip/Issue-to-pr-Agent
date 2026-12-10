import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { config } from "../config.js";

export function getModel({ temperature = 0 } = {}) {
  return new ChatGoogleGenerativeAI({
    model: config.llmModel,
    apiKey: config.googleApiKey,
    temperature,
  });
}
