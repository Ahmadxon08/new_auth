import dayjs from "dayjs";
import { User } from "../models/user.model.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";
import { RefreshToken } from "../models/refresh-token.model.js";

/**
 * Yangi foydalanuvchi ro'yxatdan o'tkazadi
 * @param {Object} userData - {username, email, password}
 * @returns {Object} - Foydalanuvchi ma'lumotlari (passwordsiz)
 */
export const register = async ({ username, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  const hashed = await hashPassword(password);
  const user = await User.create({
    username,
    email,
    password: hashed,
    role: "user",
  });

  return {
    id: user._id,
    email: user.email,
    username: user.username,
    role: user.role,
  };
};

/**
 * Foydalanuvchi login qiladi va tokenlarni yaratadi
 * @param {Object} credentials - {email, password}
 * @param {string} ip - IP manzil
 * @param {string} userAgent - Brauzer agenti
 * @returns {Object} - {accessToken, refreshToken}
 */
export const login = async ({ email, password }, ip, userAgent) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid email or password");

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new Error("Invalid email or password");

  const accessToken = generateAccessToken(user);
  const refreshTokenString = generateRefreshToken();

  let refreshToken;
  const expiresAt = dayjs().add(7, "day").toDate();
  const payload = {
    user: user._id,
    token: refreshTokenString,
    expiresAt,
    ipAddress: ip,
    userAgent,
  };

  try {
    if (!expiresAt) {
      throw new Error("Failed to compute expiresAt for refresh token");
    }

    console.log(
      "[auth.service] Creating RefreshToken with expiresAt:",
      expiresAt,
    );
    refreshToken = await RefreshToken.create(payload);
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    console.error("[auth.service] RefreshToken create error:", msg);
    throw new Error("Failed to create refresh token");
  }

  return {
    accessToken,
    refreshToken: refreshToken.token,
  };
};

/**
 * Barcha foydalanuvchilarni qaytaradi (passwordsiz)
 * @returns {Array} - Foydalanuvchilar ro'yxati
 */
export const getAllUsers = async () => {
  const users = await User.find().select("-password");
  return users;
};

/**
 * Refresh tokenni bekor qiladi (logout uchun)
 * @param {string} refreshToken - Refresh token
 */
export const logOut = async (refreshToken) => {
  const existing = await RefreshToken.findOne({ token: refreshToken });

  if (existing) {
    existing.isRevoked = true;
    await existing.save();
  }
};

/**
 * Refresh token yordamida yangi tokenlarni yaratadi
 * @param {Object} data - {token, ip, userAgent}
 * @returns {Object} - {accessToken, refreshToken}
 */
export const refresh = async ({ token, ip, userAgent }) => {
  const refreshTokenDoc = await RefreshToken.findOne({ token });
  if (!refreshTokenDoc) throw new Error("Invalid refresh token");

  if (refreshTokenDoc.isRevoked || new Date() > refreshTokenDoc.expiresAt) {
    throw new Error("Refresh token expired or revoked");
  }

  const user = await User.findById(refreshTokenDoc.user);
  if (!user) throw new Error("User not found");

  const accessToken = generateAccessToken(user);
  const refreshTokenString = generateRefreshToken();

  // Update the refresh token
  refreshTokenDoc.token = refreshTokenString;
  refreshTokenDoc.expiresAt = dayjs().add(7, "day").toDate();
  refreshTokenDoc.ipAddress = ip;
  refreshTokenDoc.userAgent = userAgent;
  await refreshTokenDoc.save();

  return {
    accessToken,
    refreshToken: refreshTokenString,
  };
};

/**
 * Foydalanuvchi rolini o'zgartiradi (faqat admin uchun)
 * @param {string} userId - Foydalanuvchi ID
 * @param {string} newRole - Yangi rol (user, admin, superAdmin)
 * @returns {Object} - O'zgartirilgan foydalanuvchi
 */
export const updateUserRole = async (userId, newRole) => {
  const validRoles = ["user", "admin", "superAdmin"];
  if (!validRoles.includes(newRole)) {
    throw new Error(`Invalid role. Must be one of: ${validRoles.join(", ")}`);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role: newRole },
    { new: true },
  ).select("-password");

  if (!user) throw new Error("User not found");

  return user;
};
