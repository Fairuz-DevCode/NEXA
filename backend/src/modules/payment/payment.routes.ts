import express from "express";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { validate } from "../../middleware/validateMiddleware.js";
import { createPaymentSchema } from "./payment.validation.js";
import { PaymentController } from "./payment.controller.js";

const router = express.Router();

// Webhook callback Midtrans (wajib publik tanpa token autentikasi)
router.post("/notification", PaymentController.handleNotification);

// Protected routes (membutuhkan autentikasi token)
router.use(verifyAccessToken);

router.post("/", validate(createPaymentSchema), PaymentController.createPayment);
router.get("/order/:orderId", PaymentController.getPaymentByOrder);

export default router;
