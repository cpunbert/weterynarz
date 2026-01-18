import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export const validateAppointmentCreate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const requiredFields = [
    "petName",
    "petType",
    "ownerName",
    "ownerEmail",
    "ownerPhone",
    "appointmentDate",
    "reason",
  ];

  const missingFields = requiredFields.filter((field) => !req.body[field]);

  if (missingFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
    return;
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.ownerEmail)) {
    res.status(400).json({
      success: false,
      error: "Invalid email format",
    });
    return;
  }

  // Date validation
  const appointmentDate = new Date(req.body.appointmentDate);
  if (isNaN(appointmentDate.getTime()) || appointmentDate <= new Date()) {
    res.status(400).json({
      success: false,
      error: "Appointment date must be a valid future date",
    });
    return;
  }

  next();
};

export const validateAppointmentUpdate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const allowedFields = [
    "petName",
    "petType",
    "ownerName",
    "ownerEmail",
    "ownerPhone",
    "appointmentDate",
    "reason",
    "status",
    "vetNotes",
  ];

  const invalidFields = Object.keys(req.body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Invalid fields: ${invalidFields.join(", ")}`,
    });
    return;
  }

  // Validate email if provided
  if (req.body.ownerEmail) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.ownerEmail)) {
      res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
      return;
    }
  }

  // Validate date if provided
  if (req.body.appointmentDate) {
    const appointmentDate = new Date(req.body.appointmentDate);
    if (isNaN(appointmentDate.getTime()) || appointmentDate <= new Date()) {
      res.status(400).json({
        success: false,
        error: "Appointment date must be a valid future date",
      });
      return;
    }
  }

  // Validate status if provided
  if (
    req.body.status &&
    !["scheduled", "completed", "cancelled", "no-show"].includes(
      req.body.status,
    )
  ) {
    res.status(400).json({
      success: false,
      error: "Status must be one of: scheduled, completed, cancelled, no-show",
    });
    return;
  }

  next();
};

export const validateIdParam = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { id } = req.params;

  // Basic UUID validation (simplified)
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    res.status(400).json({
      success: false,
      error: "Invalid appointment ID format",
    });
    return;
  }

  next();
};

export const logRequest = (
  req: Request,
  res: Response,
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
