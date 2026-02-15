import { Router } from "express";
import * as controller from "./auth.controller.js";
import { authenticate, authorize } from "./auth.middleware.js";

const router = Router();

// Ochiq routelar (auth talab qilinmaydi)
router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);

// Himoyalangan routelar
router.get("/me", authenticate, authorize(), controller.getMe); // Har qanday auth foydalanuvchi
router.get(
  "/users",
  authenticate,
  authorize("admin", "superAdmin"),
  controller.getAllUsers,
); // Faqat admin va superAdmin
router.patch(
  "/users/:userId/role",
  authenticate,
  authorize("admin", "superAdmin"),
  controller.updateUserRole,
); // Foydalanuvchi rolini o'zgartirish

export default router;
