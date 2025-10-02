import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import User from "../models/userModel.js";

// Extend JwtPayload to include our custom property
interface MyJwtPayload extends JwtPayload {
    id: string;
}

// Extend Request so req.user is recognized
export interface AuthRequest extends Request {
    user?: any;
}

export const protect = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Not authorized, no token" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ message: "JWT_SECRET not set" });
        }

        try {
            // Explicitly cast to unknown first to satisfy TypeScript
            const decoded = jwt.verify(token, process.env.JWT_SECRET) as unknown as MyJwtPayload;

            if (!decoded.id) {
                return res.status(401).json({ message: "Invalid token" });
            }

            req.user = await User.findById(decoded.id).select("-password");

            if (!req.user) {
                return res.status(404).json({ message: "User not found" });
            }

            return next();
        } catch (error) {
            return res.status(401).json({ message: "Not authorized, token failed" });
        }
    }

    return res.status(401).json({ message: "Not authorized, no token" });
};

// Role-based middlewares
export const admin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === "admin") {
        return next();
    }
    return res.status(401).json({ message: "Access denied, admin only" });
};

export const InventoryManager = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === "InventoryManager") {
        return next();
    }
    return res.status(401).json({ message: "Access denied, InventoryManager only" });
};

export const LogisticManager = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === "LogisticManager") {
        return next();
    }
    return res.status(401).json({ message: "Access denied, LogisticManager only" });
};

export const FinanceManager = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === "FinanceManager") {
        return next();
    }
    return res.status(401).json({ message: "Access denied, FinanceManager only" });
};
