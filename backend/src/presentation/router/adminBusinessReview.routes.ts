import { Router } from "express";
import { ROLE } from "../../domain/types/user.types.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { API_ROUTES } from "../../shared/constants/apiRoutes.js";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import type { IAdminBusinessReviewController } from "../interface/kyb/IAdminBusinessReviewController.js";

const router = Router();
const controller = container.get<IAdminBusinessReviewController>(TYPES.IAdminBusinessReviewController);

router.get(API_ROUTES.ROOT, authMiddleware(ROLE.ADMIN), controller.list);
router.get(API_ROUTES.APPLICATION.BY_ID, authMiddleware(ROLE.ADMIN), controller.get);
router.get(API_ROUTES.APPLICATION.AI_AUDIT, authMiddleware(ROLE.ADMIN), controller.getAudit);
router.post(API_ROUTES.APPLICATION.DECISION, authMiddleware(ROLE.ADMIN), controller.decide);
router.post(API_ROUTES.APPLICATION.RETRY, authMiddleware(ROLE.ADMIN), controller.retry);

export default router;
