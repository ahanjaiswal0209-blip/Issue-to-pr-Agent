import "dotenv/config";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} missing hai .env mein`);
  return value;
}

export const config = {
  githubToken: requireEnv("GITHUB_TOKEN"),
  githubWriteToken: requireEnv("GITHUB_WRITE_TOKEN"),
  googleApiKey: requireEnv("GOOGLE_API_KEY"),
  llmModel: process.env.LLM_MODEL || "gemini-3.5-flash-lite",
  sandboxImage: process.env.SANDBOX_IMAGE || "node:22-slim",
  workspaceDir: "workspace",
};
