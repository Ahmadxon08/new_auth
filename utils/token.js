import jwt from "jsonwebtoken";
import crypto from "crypto";

/**
 * Access token yaratadi
 * @param {Object} user - Foydalanuvchi obyekti
 * @returns {string} - JWT access token
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },

    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );
};

/**
 * Refresh token yaratadi
 * @returns {string} - Random hex string
 */
export const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString("hex");
};
