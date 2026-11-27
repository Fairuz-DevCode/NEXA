import express from "express";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { verifyAdmin } from "../../middleware/adminMiddleware.js";
import { AdminController } from "./admin.controller.js";

const router = express.Router();

// Seluruh endpoint admin wajib terotentikasi & ber-role admin, tanpa Redis cache agar realtime
router.use(verifyAccessToken);
router.use(verifyAdmin);

router.get("/dashboard", AdminController.getDashboard);
router.get("/audit-logs", AdminController.getAuditLogs);
router.get("/audit-logs/export", AdminController.exportAuditLogs);

router.get("/vouchers", AdminController.getVouchers);
router.post("/vouchers", AdminController.createVoucher);
router.put("/vouchers/:id", AdminController.updateVoucher);
router.patch("/vouchers/:id/toggle", AdminController.toggleVoucher);
router.delete("/vouchers/:id", AdminController.deleteVoucher);

router.get("/customers", AdminController.getCustomers);
router.get("/feedbacks", AdminController.getFeedbacks);

router.get("/store-address", AdminController.getStoreAddress);
router.put("/store-address", AdminController.updateStoreAddress);

router.get("/store-addresses", AdminController.getStoreAddress);
router.post("/store-addresses", AdminController.createStoreBranch);
router.put("/store-addresses/:id", AdminController.updateStoreBranch);
router.patch("/store-addresses/:id/primary", AdminController.setPrimaryStoreBranch);
router.patch("/store-addresses/:id/toggle", AdminController.toggleStoreBranchActive);
router.delete("/store-addresses/:id", AdminController.deleteStoreBranch);

export default router;
