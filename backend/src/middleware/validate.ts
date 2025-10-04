// src/middleware/validate.ts
import { body, validationResult } from "express-validator";
import type{ Request, Response, NextFunction } from "express";

const ROLE_LIST = ["Manager", "Supervisor", "Loader", "Driver", "Clerk", "Stock manager", "Other"];

// Validation for creating a staff
export const createStaffValidation = [
  body("staffId")
    .isString().trim().notEmpty().withMessage("staffId is required")
    .matches(/^EMP-\d{3}$/).withMessage("staffId must be like EMP-001"),

  body("name")
    .isString().trim().notEmpty().withMessage("name is required")
    .matches(/^[A-Za-z\s]+$/).withMessage("Name must contain only letters and spaces"),

  body("address")
    .isString().trim().notEmpty().withMessage("address is required"),

  body("dateJoined")
    .isISO8601().withMessage("dateJoined must be ISO date (YYYY-MM-DD)").toDate()
    .custom((value: Date) => {
      const now = new Date();
      if (value > now) throw new Error("dateJoined cannot be in the future");
      return true;
    }),

  body("role")
    .isString().trim().notEmpty().withMessage("role is required")
    .isIn(ROLE_LIST).withMessage(`role must be one of: ${ROLE_LIST.join(", ")}`),

  body("tasksAssigned").optional().isArray().withMessage("tasksAssigned must be an array"),
  body("tasksAssigned.*").optional().isString().withMessage("each task must be a string"),

  body("phone")
    .optional()
    .matches(/^\d{10}$/).withMessage("Phone must be exactly 10 digits"),

  body("email")
    .optional()
    .isEmail().withMessage("Invalid email address")
    .normalizeEmail(),

  body("notes").optional().isString(),
  body("active").optional().isBoolean(),
];

// Validation for updating a staff (all optional)
export const updateStaffValidation = [
  body("staffId").optional().isString().trim().notEmpty().withMessage("staffId must be a non-empty string")
    .matches(/^EMP-\d{3}$/).withMessage("staffId must be like EMP-001"),
  body("name").optional().isString().trim().notEmpty().withMessage("name must be a non-empty string")
    .matches(/^[A-Za-z\s]+$/).withMessage("Name must contain only letters and spaces"),
  body("address").optional().isString().trim().notEmpty().withMessage("address must be a non-empty string"),
  body("dateJoined").optional().isISO8601().toDate()
    .custom((value: Date) => {
      const now = new Date();
      if (value > now) throw new Error("dateJoined cannot be in the future");
      return true;
    }),
  body("role").optional().isString().trim().isIn(ROLE_LIST).withMessage(`role must be one of: ${ROLE_LIST.join(", ")}`),
  body("tasksAssigned").optional().isArray(),
  body("tasksAssigned.*").optional().isString(),
  body("phone").optional().matches(/^\d{10}$/).withMessage("Phone must be exactly 10 digits"),
  body("email").optional().isEmail().withMessage("Invalid email address").normalizeEmail(),
  body("notes").optional().isString(),
  body("active").optional().isBoolean(),
];

// Common validator middleware - formats errors as { errors: { field: msg } }
export function validate(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted: Record<string, string> = {};
    errors.array().forEach((err) => {
      const field = (err as any).path || (err as any).param; // support both versions
      if (field && !formatted[field]) {
        formatted[field] = err.msg;
      }
    });
    return res.status(400).json({ errors: formatted });
  }
  next();
}
