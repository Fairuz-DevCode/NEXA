import express from "express";
import { AddressController } from "./address.controller.js";
import { verifyAccessToken } from "../../middleware/authMiddleware.js";
import { validate } from "../../middleware/validateMiddleware.js";
import {
  createAddressSchema,
  updateAddressSchema,
} from "./address.validation.js";

const router = express.Router();

router.use(verifyAccessToken);

router.post(
  "/",
  validate(createAddressSchema),
  AddressController.createAddress,
);
router.get("/", AddressController.getAddresses);
router.patch("/:id/default", AddressController.setDefaultAddress);
router.patch(
  "/:id",
  validate(updateAddressSchema),
  AddressController.updateAddress,
);
router.delete("/:id", AddressController.deleteAddress);

export default router;
