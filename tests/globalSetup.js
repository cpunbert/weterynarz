const { execFileSync } = require("child_process");
const path = require("path");
const { writeDbPath } = require("./dbPath");

module.exports = async () => {
  const dbPath = writeDbPath();

  execFileSync(
    path.join(__dirname, "..", "node_modules", ".bin", "prisma"),
    ["migrate", "deploy"],
    {
      cwd: path.join(__dirname, ".."),
      env: { ...process.env, DATABASE_URL: `file:${dbPath}` },
      stdio: "ignore",
    },
  );
};
