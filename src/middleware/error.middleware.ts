import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export {
  AppError,
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../errors";

type HttpError = Error & {
  status?: number;
  statusCode?: number;
  code?: string;
  type?: string;
};

const PRISMA_STATUS: Record<string, number> = {
  P2002: 409, // unique constraint failed
  P2003: 409, // foreign key constraint failed (e.g. deleting a parent row)
  P2025: 404, // record to update/delete does not exist
};

export const errorHandler = (
  error: HttpError,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  logger.error("Error occurred:", {
    error: error.message,
    path: req.path,
    method: req.method,
    stack: error.stack,
  });

  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      ...(env.nodeEnv === "development" && { stack: error.stack }),
    });
    return;
  }

  // body-parser errors (malformed JSON, payload too large) carry an HTTP status.
  const httpStatus = error.status ?? error.statusCode;
  if (typeof httpStatus === "number" && httpStatus >= 400 && httpStatus < 500) {
    res.status(httpStatus).json({
      success: false,
      error:
        httpStatus === 413 ? "Request body too large" : "Invalid request body",
    });
    return;
  }

  if (error.name === "PrismaClientValidationError") {
    res.status(400).json({
      success: false,
      error: "Invalid request data",
    });
    return;
  }

  if (error.code && PRISMA_STATUS[error.code]) {
    res.status(PRISMA_STATUS[error.code]).json({
      success: false,
      error:
        PRISMA_STATUS[error.code] === 404
          ? "Resource not found"
          : "Request conflicts with the current state of the resource",
    });
    return;
  }

  res.status(500).json({
    success: false,
    error:
      env.nodeEnv === "development" ? error.message : "Internal server error",
  });
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.path}`,
  });
};
