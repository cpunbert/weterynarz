const { execFileSync } = require("child_process");
const { rmSync } = require("fs");
const os = require("os");
const path = require("path");

const DB_PATH = path.join(os.tmpdir(), "vet-test.db");

module.exports = async () => {
  rmSync(DB_PATH, { force: true });

  execFileSync(
    path.join(__dirname, "..", "node_modules", ".bin", "prisma"),
    ["migrate", "deploy"],
    {
      cwd: path.join(__dirname, ".."),
      env: { ...process.env, DATABASE_URL: `file:${DB_PATH}` },
      stdio: "ignore",
    },
  );
};
