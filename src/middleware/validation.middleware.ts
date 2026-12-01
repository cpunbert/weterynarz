import { Request, Response, NextFunction } from "express";
import {
  DEFAULT_LIMIT,
  MAX_LIMIT,
  Pagination,
} from "../models/pagination.model";
import { logger } from "../utils/logger";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9][0-9 ().-]{5,24}$/;

export const APPOINTMENT_STATUSES = [
  "scheduled",
  "completed",
  "cancelled",
  "no-show",
] as const;

type Body = Record<string, unknown>;

function bodyOf(req: Request): Body {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? (req.body as Body)
    : {};
}

function fail(res: Response, status: number, error: string): void {
  res.status(status).json({ success: false, error });
}

function rejectUnknownFields(
  req: Request,
  res: Response,
  allowed: readonly string[],
): boolean {
  const invalid = Object.keys(bodyOf(req)).filter(
    (field) => !allowed.includes(field),
  );

  if (invalid.length > 0) {
    fail(res, 400, `Invalid fields: ${invalid.join(", ")}`);
    return true;
  }

  return false;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

function hasAtLeastOneField(req: Request): boolean {
  return Object.keys(bodyOf(req)).length > 0;
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseQueryInt(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function paginationError(req: Request): string | null {
  const { limit, offset } = req.query;

  if (limit !== undefined) {
    const parsed = parseQueryInt(limit);
    if (parsed === null || parsed < 1 || parsed > MAX_LIMIT) {
      return `limit must be an integer between 1 and ${MAX_LIMIT}`;
    }
  }

  if (offset !== undefined && parseQueryInt(offset) === null) {
    return "offset must be a non-negative integer";
  }

  return null;
}

export function paginationFrom(req: Request): Pagination {
  return {
    limit: parseQueryInt(req.query.limit) ?? DEFAULT_LIMIT,
    offset: parseQueryInt(req.query.offset) ?? 0,
  };
}

export const validateCustomerCreate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = ["firstName", "lastName", "email", "phone"];
  if (rejectUnknownFields(req, res, allowed)) return;

  const body = bodyOf(req);
  const missing = allowed.filter((field) => !isNonEmptyString(body[field]));
  if (missing.length > 0) {
    fail(res, 400, `Missing required fields: ${missing.join(", ")}`);
    return;
  }

  if (!EMAIL_REGEX.test(body.email as string)) {
    fail(res, 400, "Invalid email format");
    return;
  }

  if (!PHONE_REGEX.test(body.phone as string)) {
    fail(res, 400, "Invalid phone format");
    return;
  }

  next();
};

export const validateCustomerUpdate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = ["firstName", "lastName", "email", "phone"];
  if (rejectUnknownFields(req, res, allowed)) return;

  if (!hasAtLeastOneField(req)) {
    fail(res, 400, "No fields to update");
    return;
  }

  const body = bodyOf(req);
  for (const field of ["firstName", "lastName", "phone"]) {
    if (body[field] !== undefined && !isNonEmptyString(body[field])) {
      fail(res, 400, `${field} must be a non-empty string`);
      return;
    }
  }

  if (body.email !== undefined) {
    if (
      !isNonEmptyString(body.email) ||
      !EMAIL_REGEX.test(body.email as string)
    ) {
      fail(res, 400, "Invalid email format");
      return;
    }
  }

  if (body.phone !== undefined && !PHONE_REGEX.test(body.phone as string)) {
    fail(res, 400, "Invalid phone format");
    return;
  }

  next();
};

export const validatePetCreate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = ["name", "species", "breed", "birthDate", "customerId"];
  if (rejectUnknownFields(req, res, allowed)) return;

  const body = bodyOf(req);
  const required = ["name", "species", "customerId"];
  const missing = required.filter((field) => !isNonEmptyString(body[field]));
  if (missing.length > 0) {
    fail(res, 400, `Missing required fields: ${missing.join(", ")}`);
    return;
  }

  if (!isValidUuid(body.customerId)) {
    fail(res, 400, "customerId must be a UUID");
    return;
  }

  if (body.breed !== undefined && typeof body.breed !== "string") {
    fail(res, 400, "breed must be a string");
    return;
  }

  if (body.birthDate !== undefined && !parseDate(body.birthDate)) {
    fail(res, 400, "Invalid birthDate format");
    return;
  }

  next();
};

export const validatePetUpdate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = ["name", "species", "breed", "birthDate"];
  if (rejectUnknownFields(req, res, allowed)) return;

  if (!hasAtLeastOneField(req)) {
    fail(res, 400, "No fields to update");
    return;
  }

  const body = bodyOf(req);
  for (const field of ["name", "species"]) {
    if (body[field] !== undefined && !isNonEmptyString(body[field])) {
      fail(res, 400, `${field} must be a non-empty string`);
      return;
    }
  }

  if (body.breed !== undefined && typeof body.breed !== "string") {
    fail(res, 400, "breed must be a string");
    return;
  }

  if (body.birthDate !== undefined && !parseDate(body.birthDate)) {
    fail(res, 400, "Invalid birthDate format");
    return;
  }

  next();
};

export const validateListQuery = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const invalid = Object.keys(req.query).filter(
    (field) => field !== "limit" && field !== "offset",
  );

  if (invalid.length > 0) {
    fail(res, 400, `Invalid query parameters: ${invalid.join(", ")}`);
    return;
  }

  const error = paginationError(req);
  if (error) {
    fail(res, 400, error);
    return;
  }

  next();
};

export const validateAppointmentQuery = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = [
    "status",
    "startDate",
    "endDate",
    "petId",
    "customerId",
    "limit",
    "offset",
  ];

  const invalid = Object.keys(req.query).filter(
    (field) => !allowed.includes(field),
  );
  if (invalid.length > 0) {
    fail(res, 400, `Invalid query parameters: ${invalid.join(", ")}`);
    return;
  }

  const { status, startDate, endDate, petId, customerId } = req.query;

  if (
    status !== undefined &&
    !APPOINTMENT_STATUSES.includes(
      status as (typeof APPOINTMENT_STATUSES)[number],
    )
  ) {
    fail(res, 400, `Status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`);
    return;
  }

  let start: Date | null = null;
  if (startDate !== undefined) {
    start = parseDate(startDate);
    if (!start) {
      fail(res, 400, "Invalid startDate format");
      return;
    }
  }

  let end: Date | null = null;
  if (endDate !== undefined) {
    end = parseDate(endDate);
    if (!end) {
      fail(res, 400, "Invalid endDate format");
      return;
    }
  }

  if (start && end && start > end) {
    fail(res, 400, "startDate must be before endDate");
    return;
  }

  if (petId !== undefined && !isValidUuid(petId)) {
    fail(res, 400, "petId must be a UUID");
    return;
  }

  if (customerId !== undefined && !isValidUuid(customerId)) {
    fail(res, 400, "customerId must be a UUID");
    return;
  }

  const error = paginationError(req);
  if (error) {
    fail(res, 400, error);
    return;
  }

  next();
};

export const validateAppointmentCreate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = [
    "appointmentDate",
    "reason",
    "notes",
    "status",
    "petId",
    "customerId",
  ];
  if (rejectUnknownFields(req, res, allowed)) return;

  const body = bodyOf(req);
  const required = ["appointmentDate", "reason", "petId", "customerId"];
  const missing = required.filter((field) => !isNonEmptyString(body[field]));
  if (missing.length > 0) {
    fail(res, 400, `Missing required fields: ${missing.join(", ")}`);
    return;
  }

  const appointmentDate = parseDate(body.appointmentDate);
  if (!appointmentDate) {
    fail(res, 400, "Invalid appointment date format");
    return;
  }

  if (appointmentDate <= new Date()) {
    fail(res, 400, "Appointment date must be in the future");
    return;
  }

  if (!isValidUuid(body.petId)) {
    fail(res, 400, "petId must be a UUID");
    return;
  }

  if (!isValidUuid(body.customerId)) {
    fail(res, 400, "customerId must be a UUID");
    return;
  }

  if (body.status !== undefined && body.status !== "scheduled") {
    fail(
      res,
      400,
      "Only scheduled status is allowed when creating an appointment",
    );
    return;
  }

  if (body.notes !== undefined && typeof body.notes !== "string") {
    fail(res, 400, "notes must be a string");
    return;
  }

  next();
};

export const validateAppointmentUpdate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowed = ["appointmentDate", "reason", "notes", "status"];
  if (rejectUnknownFields(req, res, allowed)) return;

  if (!hasAtLeastOneField(req)) {
    fail(res, 400, "No fields to update");
    return;
  }

  const body = bodyOf(req);

  if (body.appointmentDate !== undefined) {
    const appointmentDate = parseDate(body.appointmentDate);
    if (!appointmentDate) {
      fail(res, 400, "Invalid appointment date format");
      return;
    }
    if (appointmentDate <= new Date()) {
      fail(res, 400, "Appointment date must be in the future");
      return;
    }
  }

  if (body.reason !== undefined && !isNonEmptyString(body.reason)) {
    fail(res, 400, "reason must be a non-empty string");
    return;
  }

  if (
    body.status !== undefined &&
    !APPOINTMENT_STATUSES.includes(
      body.status as (typeof APPOINTMENT_STATUSES)[number],
    )
  ) {
    fail(res, 400, `Status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`);
    return;
  }

  if (body.notes !== undefined && typeof body.notes !== "string") {
    fail(res, 400, "notes must be a string");
    return;
  }

  next();
};

export const validateIdParam = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { id, customerId } = req.params;
  const idToValidate = id || customerId;

  if (!idToValidate) {
    fail(res, 400, "ID parameter is required");
    return;
  }

  if (!UUID_REGEX.test(idToValidate)) {
    fail(res, 400, "Invalid ID format (must be UUID)");
    return;
  }

  next();
};

export const logRequest = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  logger.info(`${req.method} ${req.path}`, {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });
  next();
};
