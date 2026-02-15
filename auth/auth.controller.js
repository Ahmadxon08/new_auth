import * as authService from "./auth.service.js";

/**
 * Yangi foydalanuvchi ro'yxatdan o'tkazadi
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const register = async (req, res) => {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Foydalanuvchi login qiladi va access/refresh tokenlarni qaytaradi
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const login = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await authService.login(
      req.body,
      req.ip,
      req.headers["user-agent"],
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        accessToken,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

/**
 * Refresh token yordamida yangi access token yaratadi
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) throw new Error("Refresh token not provided");

    const { accessToken, refreshToken } = await authService.refresh({
      token,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({
      success: true,
      accessToken,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

/**
 * Joriy foydalanuvchi ma'lumotlarini qaytaradi (authenticate middleware orqali)
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const getMe = async (req, res) => {
  try {
    res.json(req.user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Barcha foydalanuvchilarni qaytaradi (faqat admin/superAdmin uchun)
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await authService.getAllUsers();
    res.json({
      success: true,
      message: "Users retrieved successfully",
      totalUsers: users.length,
      data: users,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Foydalanuvchi logout qiladi va refresh tokenni bekor qiladi
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      await authService.logOut(token);
    }
    res.clearCookie("refreshToken");
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

/**
 * Foydalanuvchi rolini o'zgartiradi (faqat admin uchun)
 * @param {Object} req - Express request obyekti
 * @param {Object} res - Express response obyekti
 */
export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!userId || !role) {
      return res.status(400).json({
        success: false,
        message: "userId (in URL) and role (in body) are required",
      });
    }

    const updatedUser = await authService.updateUserRole(userId, role);
    res.json({
      success: true,
      message: "User role updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
