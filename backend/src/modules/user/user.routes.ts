import express from "express";
import { UserController } from "./user.controller.js";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyAccessToken);

router.get("/me", UserController.getProfile);
router.patch("/me", UserController.updateProfile);
router.put("/me/change-password", UserController.changePassword);

export default router;
