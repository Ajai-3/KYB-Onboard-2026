import { Router } from "express";
import { ROLE } from "../../domain/types/user.types.js";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { IAdminBusinessReviewController } from "../interface/kyb/IAdminBusinessReviewController.js";

const router = Router();
const controller = container.get<IAdminBusinessReviewController>(TYPES.IAdminBusinessReviewController);

router.use(authMiddleware(ROLE.ADMIN));
router.get("/", controller.list);
router.get("/:applicationId", controller.get);
router.post("/:applicationId/decision", controller.decide);
router.post("/:applicationId/retry", controller.retry);

export default router;
