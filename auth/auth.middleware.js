import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

/**
 * Access tokenni tekshiradi va foydalanuvchini req.user ga qo'shadi
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Next middleware
 */
export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = header.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(payload.userId).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

/**
 * Foydalanuvchi rolini tekshiradi
 * @param {...string} roles - Ruxsat berilgan rollar
 * @returns {Function} - Middleware funksiya
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    if (roles.length === 0) {
      return next();
    }
    if (!roles.includes(req.user.role)) {
      console.log(
        `Forbidden access attempt by user ${req.user.id} with role ${req.user.role}`,
      );
      return res.status(403).json({
        success: false,
        message: "Forbidden: You don't have permission to access this resource",
      });
    }
    next();
  };
};
