import { Request, Response, NextFunction } from "express";
import { createHash, timingSafeEqual } from "crypto";
import { env } from "../config/env";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function matchesAnyKey(provided: string): boolean {
  const providedDigest = digest(provided);
  return env.apiKeys.some((key) =>
    timingSafeEqual(providedDigest, digest(key)),
  );
}

function extractKey(req: Request): string | undefined {
  const headerKey = req.get("X-API-Key");
  if (headerKey) return headerKey.trim();

  const authorization = req.get("Authorization");
  const bearerMatch = authorization?.match(/^Bearer\s+(.+)$/i);
  if (bearerMatch) {
    return bearerMatch[1].trim();
  }

  return undefined;
}

export const requireApiKey = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const provided = extractKey(req);

  // Fail closed: with no configured keys, every API request is rejected.
  if (!provided || env.apiKeys.length === 0 || !matchesAnyKey(provided)) {
    res.status(401).json({
      success: false,
      error: "Unauthorized",
    });
    return;
  }

  next();
};
