import { API_ROUTES } from "../../shared/constants/apiRoutes.js";
import { Router } from "express";
import { ROLE } from "../../domain/types/user.types.js";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { IAdminBusinessReviewController } from "../interface/kyb/IAdminBusinessReviewController.js";

const router = Router();
const controller = container.get<IAdminBusinessReviewController>(TYPES.IAdminBusinessReviewController);

router.use(authMiddleware(ROLE.ADMIN));
router.get(API_ROUTES.ROOT, controller.list);
router.get(API_ROUTES.APPLICATION.BY_ID, controller.get);
router.post(API_ROUTES.APPLICATION.DECISION, controller.decide);
router.post(API_ROUTES.APPLICATION.RETRY, controller.retry);

export default router;
