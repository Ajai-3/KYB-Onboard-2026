import { Router } from "express";
import { ROLE } from "../../domain/types/user.types.js";
import { container } from "../../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { IBusinessApplicationController } from "../interface/kyb/IBusinessApplicationController.js";

const router = Router();
const controller = container.get<IBusinessApplicationController>(TYPES.IBusinessApplicationController);

router.use(authMiddleware(ROLE.USER));
router.post("/", controller.createDraft);
router.get("/", controller.listOwned);
router.get("/:applicationId", controller.getOwned);
router.patch("/:applicationId", controller.updateDraft);
router.post("/:applicationId/upload-url", controller.issueUploadUrl);
router.post("/:applicationId/upload-complete", controller.completeUpload);
router.post("/:applicationId/submit", controller.submit);

export default router;
