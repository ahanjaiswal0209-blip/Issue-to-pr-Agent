import "dotenv/config";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} missing hai .env mein`);
  return value;
}

export const config = {
  githubToken: requireEnv("GITHUB_TOKEN"),
  googleApiKey: requireEnv("GOOGLE_API_KEY"),
  workspaceDir: "workspace",
};
