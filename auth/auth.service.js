import dayjs from "dayjs";
import { User } from "../models/user.model.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.js";
import { RefreshToken } from "../models/refresh-token.model.js";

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
  });

  return {
    id: user._id,
    email: user.email,
    username: user.username,
    role: user.role,
  };
};

export const login = async ({ email, password }, ip, userAgent) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid email or password");

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new Error("Invalid email or password");

  const accessToken = generateAccessToken(user);
  const refreshTokenString = generateRefreshToken();

  const refreshToken = await RefreshToken.create({
    user: user._id,
    token: refreshTokenString,
    expiresAt: dayjs().add(7, "day").toDate(),
    ipAddress: ip,
    userAgent,
  });

  return {
    accessToken,
    refreshToken: refreshToken.token,
  };
};

export const logOut = async (refreshToken) => {
  const existing = await RefreshToken.findOne({ token: refreshToken });

  if (existing) {
    existing.isRevoked = true;
    await existing.save();
  }
};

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
