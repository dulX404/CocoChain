import type { Request, Response, NextFunction } from "express";

export interface AuthData {
  id: string;
  role: "buyer" | "farmOwner" | "user" | "admin";
  email: string;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthData;
    }
  }
}

// Mock auth middleware
export const mockAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 🧠 Simulate a logged-in buyer
  const mockUser: AuthData = {
    id: "64f123456789abcdef012345",
    role: "user", // ✅ must be "user" or "buyer" depending on controller check
    email: "buyer@example.com",
  };

  req.user = mockUser;
  res.locals.user = mockUser;

  next();
};

// Optional alias export
export { mockAuthMiddleware as mockAuth };
