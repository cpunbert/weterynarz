const { rmSync } = require("fs");
const os = require("os");
const path = require("path");

const DB_PATH = path.join(os.tmpdir(), "vet-test.db");

module.exports = async () => {
  rmSync(DB_PATH, { force: true });
  rmSync(`${DB_PATH}-journal`, { force: true });
  rmSync(`${DB_PATH}-wal`, { force: true });
  rmSync(`${DB_PATH}-shm`, { force: true });
};
