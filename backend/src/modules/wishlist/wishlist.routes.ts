import { Router } from "express";
import { WishlistController } from "./wishlist.controller.js";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";

const router = Router();

router.use(verifyAccessToken);

router.get("/", WishlistController.getUserWishlist);
router.post("/toggle", WishlistController.toggleWishlist);

export default router;
