import express from "express";
import { UserController } from "./user.controller.js";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { uploadAvatarImage } from "../../middleware/uploadAvatarMiddleware.js";

const router = express.Router();

router.use(verifyAccessToken);

router.get("/me", UserController.getProfile);
router.patch("/me", UserController.updateProfile);
router.post("/me/avatar", uploadAvatarImage, UserController.uploadAvatar);
router.put("/me/change-password", UserController.changePassword);
router.get("/me/sessions", UserController.getSessions);
router.post("/me/logout-all", UserController.logoutAllSessions);
router.get("/me/vouchers", UserController.getVouchers);
router.get("/me/export", UserController.exportData);
router.delete("/me", UserController.deleteAccount);
router.post("/me/feedback", UserController.submitFeedback);

export default router;
