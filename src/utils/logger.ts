import { env } from "../config/env";

type Level = "error" | "warn" | "info" | "debug" | "silent";
type EmitLevel = Exclude<Level, "silent">;

const LEVELS: Record<Level, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  silent: 4,
};

const SENSITIVE_KEY =
  /^(email|e-mail|phone|phone_?number|password|passwd|token|access_?token|refresh_?token|authorization|api_?key|x-api-key|secret|cookie|set-cookie)$/i;

function currentLevel(): Level {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  return raw in LEVELS ? (raw as Level) : "info";
}

function shouldLog(level: EmitLevel): boolean {
  return LEVELS[level] <= LEVELS[currentLevel()];
}

function redact(
  value: unknown,
  seen: WeakSet<object> = new WeakSet(),
  depth = 0,
): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack };
  }

  if (seen.has(value as object) || depth > 5) {
    return "[Circular]";
  }
  seen.add(value as object);

  if (Array.isArray(value)) {
    return value.map((item) => redact(item, seen, depth + 1));
  }

  const result: Record<string, unknown> = {};
  for (const [key, nested] of Object.entries(
    value as Record<string, unknown>,
  )) {
    result[key] = SENSITIVE_KEY.test(key)
      ? "[REDACTED]"
      : redact(nested, seen, depth + 1);
  }
  return result;
}

function emit(level: EmitLevel, message: string, args: unknown[]): void {
  if (!shouldLog(level)) return;

  const meta =
    args.length === 0
      ? undefined
      : args.length === 1
        ? redact(args[0])
        : redact(args);
  const timestamp = new Date().toISOString();

  if (env.nodeEnv === "production") {
    const record: Record<string, unknown> = { timestamp, level, message };
    if (meta !== undefined) record.meta = meta;
    const line = JSON.stringify(record);

    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else if (level === "debug") console.debug(line);
    else console.log(line);
    return;
  }

  const prefix = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
  const extra = meta === undefined ? [] : [meta];

  if (level === "error") console.error(prefix, ...extra);
  else if (level === "warn") console.warn(prefix, ...extra);
  else if (level === "debug") console.debug(prefix, ...extra);
  else console.log(prefix, ...extra);
}

export const logger = {
  error: (message: string, ...args: unknown[]): void =>
    emit("error", message, args),
  warn: (message: string, ...args: unknown[]): void =>
    emit("warn", message, args),
  info: (message: string, ...args: unknown[]): void =>
    emit("info", message, args),
  debug: (message: string, ...args: unknown[]): void =>
    emit("debug", message, args),
};
