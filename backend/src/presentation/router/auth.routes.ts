import { Router } from "express";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import type { IAuthController } from "../interface/auth/IAuthController.js";

const router = Router();
const authController = container.get<IAuthController>(TYPES.IAuthController);

router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/verify", authController.verify);
router.post("/logout", authController.logout);

router.post("/auth/refresh", authController.refreshToken);

export default router;
