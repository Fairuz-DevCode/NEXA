import { Request, Response, NextFunction } from "express";
import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";

const getUploadDir = () => {
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, "backend/public"))) {
    return path.join(cwd, "backend/public/img/avatars");
  }
  return path.join(cwd, "public/img/avatars");
};

const storage = multer.memoryStorage();

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimeType = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (allowedMimeType.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error("Hanya file gambar JPEG, PNG, atau WebP yang diperbolehkan!"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Max 5MB untuk avatar
  },
});

export const uploadAvatarImage = (req: Request, res: Response, next: NextFunction) => {
  upload.single("avatar")(req, res, async (err: any) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Gagal upload avatar: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: "File foto profil wajib dipilih." });
    }

    try {
      const uploadDir = getUploadDir();
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const userId = req.user?.id || "user";
      const filename = `avatar-${userId}-${Date.now()}.webp`;
      const outputPath = path.join(uploadDir, filename);

      await sharp(req.file.buffer)
        .resize(400, 400, {
          fit: "cover",
          position: "center",
        })
        .webp({ quality: 85 })
        .toFile(outputPath);

      (req.file as any).savedPath = `/uploads/avatars/${filename}`;
      next();
    } catch (err: any) {
      console.error("Error processing avatar:", err);
      return res.status(500).json({ message: err?.message || "Gagal memproses foto profil." });
    }
  });
};
