const fs = require("fs");
const os = require("os");
const path = require("path");

// A small marker file lets the Jest global setup (main process) tell each
// worker which database this run owns, so concurrent runs do not collide.
const MARKER = path.join(os.tmpdir(), "vet-test-db-path");
const FALLBACK = path.join(os.tmpdir(), "vet-test.db");

function writeDbPath() {
  const dbPath = path.join(
    os.tmpdir(),
    `vet-test-${process.pid}-${Date.now()}.db`,
  );
  fs.writeFileSync(MARKER, dbPath, "utf8");
  return dbPath;
}

function readDbPath() {
  try {
    const value = fs.readFileSync(MARKER, "utf8").trim();
    return value.length > 0 ? value : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

function cleanupDbPath() {
  const dbPath = readDbPath();
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    fs.rmSync(`${dbPath}${suffix}`, { force: true });
  }
  fs.rmSync(MARKER, { force: true });
  return dbPath;
}

module.exports = { writeDbPath, readDbPath, cleanupDbPath };
