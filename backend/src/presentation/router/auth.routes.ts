import { API_ROUTES } from "../../shared/constants/apiRoutes.js";
import { Router } from "express";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import type { IAuthController } from "../interface/auth/IAuthController.js";
import { authRateLimit } from "../middleware/rateLimitMiddleware.js";

const router = Router();
const authController = container.get<IAuthController>(TYPES.IAuthController);

router.post(API_ROUTES.AUTH.LOGIN, authRateLimit, authController.login);
router.post(API_ROUTES.AUTH.REGISTER, authRateLimit, authController.register);
router.patch(API_ROUTES.AUTH.VERIFY, authRateLimit, authController.verify);
router.post(API_ROUTES.AUTH.LOGOUT, authController.logout);

router.post(API_ROUTES.AUTH.REFRESH, authController.refreshToken);

export default router;
