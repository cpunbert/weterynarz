import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export const validateAppointmentCreate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const requiredFields = ["appointmentDate", "reason", "petId", "customerId"];

  const missingFields = requiredFields.filter((field) => !req.body[field]);

  if (missingFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
    return;
  }

  const appointmentDate = new Date(req.body.appointmentDate);
  if (isNaN(appointmentDate.getTime())) {
    res.status(400).json({
      success: false,
      error: "Invalid appointment date format",
    });
    return;
  }

  if (appointmentDate <= new Date()) {
    res.status(400).json({
      success: false,
      error: "Appointment date must be in the future",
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
    "appointmentDate",
    "reason",
    "notes",
    "status",
    "petId",
    "customerId",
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

  if (req.body.appointmentDate) {
    const appointmentDate = new Date(req.body.appointmentDate);
    if (isNaN(appointmentDate.getTime())) {
      res.status(400).json({
        success: false,
        error: "Invalid appointment date format",
      });
      return;
    }
  }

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
  const { id, customerId } = req.params;
  const idToValidate = id || customerId;

  if (!idToValidate) {
    res.status(400).json({
      success: false,
      error: "ID parameter is required",
    });
    return;
  }

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(idToValidate)) {
    res.status(400).json({
      success: false,
      error: "Invalid ID format (must be UUID)",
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
