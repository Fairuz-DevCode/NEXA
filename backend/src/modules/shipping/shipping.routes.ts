import express from "express";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { verifyAdmin } from "../../middleware/adminMiddleware.js";
import { validate } from "../../middleware/validateMiddleware.js";
import { updateShippingSchema } from "./shipping.validation.js";
import { ShippingController } from "./shipping.controller.js";

const router = express.Router();

// Public route (kalkulasi estimasi biaya ongkir & cetak resi thermal)
router.post("/calculate", ShippingController.calculateCost);
router.get("/order/:orderId/label", ShippingController.getShippingLabel);

// Protected routes (membutuhkan autentikasi token)
router.use(verifyAccessToken);

router.patch("/order/:orderId", verifyAdmin, validate(updateShippingSchema), ShippingController.updateShipping);
router.get("/order/:orderId", ShippingController.getShipping);
router.patch("/order/:orderId/complete", ShippingController.completeOrder);

export default router;
