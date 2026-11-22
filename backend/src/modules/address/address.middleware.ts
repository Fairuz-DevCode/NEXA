import { Request, Response, NextFunction } from "express";
import { AddressModel } from "./address.model.js";
// @ts-ignore
import stringSimilarity from "string-similarity";

export const checkDuplicateAddress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;
    if (!userId) return next();

    const { postal_code, street_address } = req.body;

    if (!postal_code || !street_address) {
      return next();
    }

    const existingAddresses = await AddressModel.getAddressesByUserId(userId);
    const targetAddressId = req.params?.id ? String(req.params.id) : null;

    const cleanText = (text: string) =>
      text
        .toLowerCase()
        .replace(/[.,\/#$%\^&\*;:{}=\-_`~()]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const extractNumbers = (text: string): string[] => {
      return text.match(/\d+/g) || [];
    };

    const newPostal = String(postal_code).trim();
    const newStreet = cleanText(street_address);
    const newNumbers = extractNumbers(newStreet);

    for (const existing of existingAddresses) {
      // 1. Abaikan data diri sendiri saat operasi update (PATCH /:id)
      if (targetAddressId && String(existing.id) === targetAddressId) {
        continue;
      }

      const existingPostal = String(existing.postal_code).trim();

      if (newPostal === existingPostal) {
        const existingStreet = cleanText(existing.street_address);

        // 2. Alamat persis sama (100% duplicate)
        if (newStreet === existingStreet) {
          return res.status(400).json({
            status: "fail",
            message: "Validation failed",
            errors: [
              {
                field: "street_address",
                message: "This exact address already exists in your address book",
              },
            ],
          });
        }

        // 3. Pengecekan nomor rumah/unit/lantai/blok
        // Jika nomor rumah/unit berbeda (misal: "No. 5" vs "No. 6"), BUKAN duplikat
        const existingNumbers = extractNumbers(existingStreet);
        const hasDifferentNumbers =
          newNumbers.length > 0 &&
          existingNumbers.length > 0 &&
          JSON.stringify(newNumbers) !== JSON.stringify(existingNumbers);

        if (hasDifferentNumbers) {
          continue; // Rumah/unit berbeda, loloskan
        }

        // 4. Cek kemiripan fuzzy string jika nomor sama atau tidak ada nomor
        // Ambang batas dinaikkan ke 90% untuk mencegah false positive pada alamat pendek
        const similarity =
          stringSimilarity.compareTwoStrings(newStreet, existingStreet) * 100;

        if (similarity > 90) {
          return res.status(400).json({
            status: "fail",
            message: "Validation failed",
            errors: [
              {
                field: "street_address",
                message: `The address is too similar to an existing record (${similarity.toFixed(1)}% similarity) under the same postal code`,
              },
            ],
          });
        }
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};
