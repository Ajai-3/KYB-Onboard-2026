import { API_ROUTES } from "../../shared/constants/apiRoutes.js";
import { Router } from "express";
import { ROLE } from "../../domain/types/user.types.js";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { IBusinessApplicationController } from "../interface/kyb/IBusinessApplicationController.js";

const router = Router();
const controller = container.get<IBusinessApplicationController>(TYPES.IBusinessApplicationController);

router.use(authMiddleware(ROLE.USER));
router.post(API_ROUTES.ROOT, controller.createDraft);
router.get(API_ROUTES.ROOT, controller.listOwned);
router.get(API_ROUTES.APPLICATION.BY_ID, controller.getOwned);
router.patch(API_ROUTES.APPLICATION.BY_ID, controller.updateDraft);
router.post(API_ROUTES.APPLICATION.UPLOAD_URL, controller.issueUploadUrl);
router.post(API_ROUTES.APPLICATION.UPLOAD_COMPLETE, controller.completeUpload);
router.post(API_ROUTES.APPLICATION.SUBMIT, controller.submit);

export default router;
