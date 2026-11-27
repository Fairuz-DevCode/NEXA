import express from "express";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { verifyAdmin } from "../../middleware/adminMiddleware.js";
import { validate } from "../../middleware/validateMiddleware.js";
import { idempotency } from "../../middleware/idempotencyMiddleware.js";
import { createOrderSchema, validatePromoSchema } from "./order.validation.js";
import { OrderController } from "./order.controller.js";

const router = express.Router();

router.use(verifyAccessToken);

// Admin routes (ditaruh sebelum /:id agar /admin tidak tertangkap sebagai param :id)
router.get("/admin", verifyAdmin, OrderController.getAllOrdersForAdmin);
router.patch("/:id/status", verifyAdmin, OrderController.updateOrderStatusByAdmin);

// Promo Preview route (Stacking: Product Voucher + Shipping Voucher + Loyalty Points)
router.post("/validate-promo", validate(validatePromoSchema), OrderController.validatePromo);

// User routes
router.post("/", idempotency(120), validate(createOrderSchema), OrderController.createOrder);
router.get("/", OrderController.getOrderHistory);
router.get("/:id", OrderController.getOrderDetail);
router.patch("/:id/cancel", OrderController.cancelOrder);

export default router;
