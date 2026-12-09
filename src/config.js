import "dotenv/config";

const githubToken = process.env.GITHUB_TOKEN;

if (!githubToken) {
  throw new Error("GITHUB_TOKEN missing hai .env mein");
}

export const config = {
  githubToken,
  workspaceDir: "workspace",
};
