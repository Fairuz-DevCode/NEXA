import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { memoryStorage } from 'multer';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const imageMulterOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: {
    fileSize: Number(process.env.UPLOAD_MAX_BYTES ?? 5 * 1024 * 1024),
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has((file.mimetype || '').toLowerCase())) {
      cb(null, true);
    } else {
      cb(
        new BadRequestException(
          'Hanya file gambar JPEG, PNG, atau WebP yang diperbolehkan!',
        ) as unknown as Error,
        false,
      );
    }
  },
};

function getPublicAssetDir(): string {
  return process.env.PUBLIC_ASSET_DIR ?? path.resolve(process.cwd(), 'public');
}

export async function saveProductImageWebp(buffer: Buffer): Promise<string> {
  const uploadDir = path.join(getPublicAssetDir(), 'img/products');
  await fs.mkdir(uploadDir, { recursive: true });

  const filename = `product-${Date.now()}.webp`;
  const outputPath = path.join(uploadDir, filename);

  await sharp(buffer)
    .resize(1000, 1000, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 80 })
    .toFile(outputPath);

  return `/uploads/products/${filename}`;
}

export async function saveAvatarImageWebp(
  buffer: Buffer,
  userId: number,
): Promise<string> {
  const uploadDir = path.join(getPublicAssetDir(), 'img/avatars');
  await fs.mkdir(uploadDir, { recursive: true });

  const filename = `avatar-${userId}-${Date.now()}.webp`;
  const outputPath = path.join(uploadDir, filename);

  await sharp(buffer)
    .resize(400, 400, {
      fit: 'cover',
      position: 'center',
    })
    .webp({ quality: 85 })
    .toFile(outputPath);

  return `/uploads/avatars/${filename}`;
}
