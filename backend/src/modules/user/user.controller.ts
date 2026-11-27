import { Request, Response, NextFunction } from "express";
import { UserService } from "./user.service.js";
import {
  validateUpdateUser,
  validateChangePassword,
  normalizeIndonesianPhone,
} from "./user.validation.js";
import { AppError } from "../../utils/appError.js";
import env from "../../config/env.js";

export class UserController {
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const user = await UserService.getUserById(userId);

      return res.status(200).json({
        status: "success",
        message: "User profile fetched successfully",
        payload: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const validationError = validateUpdateUser(req.body);

      if (validationError) {
        throw new AppError("Validation failed", 422, validationError);
      }

      const userId = req.user!.id;
      const {
        name,
        phone,
        gender,
        birth_date,
        preferred_shoe_size,
        preferred_clothing_size,
        preferred_style,
        notification_prefs,
      } = req.body;

      const hasAnyField = [
        name,
        phone,
        gender,
        birth_date,
        preferred_shoe_size,
        preferred_clothing_size,
        preferred_style,
        notification_prefs,
      ].some((v) => v !== undefined);

      if (!hasAnyField) {
        throw new AppError("setidaknya 1 harus di rubah", 400);
      }

      const normalizedPhone = phone !== undefined ? normalizeIndonesianPhone(phone) : undefined;

      const updatedUser = await UserService.updateUserProfile(userId, {
        name,
        phone: normalizedPhone,
        gender,
        birth_date,
        preferred_shoe_size,
        preferred_clothing_size,
        preferred_style,
        notification_prefs,
      });

      return res.status(200).json({
        status: "success",
        message: "User profile updated successfully",
        payload: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async uploadAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = Number(req.user!.id);
      const savedPath = (req.file as any)?.savedPath;
      if (!savedPath) {
        throw new AppError("File foto profil gagal diproses", 400);
      }

      const updatedUser = await UserService.updateUserAvatar(userId, savedPath);

      return res.status(200).json({
        status: "success",
        message: "Foto profil berhasil diperbarui",
        payload: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const normalizedBody = {
        currentPassword: req.body.currentPassword || req.body.oldPassword,
        newPassword: req.body.newPassword,
      };
      const validationError = validateChangePassword(normalizedBody);

      if (validationError) {
        throw new AppError("Validation failed", 422, validationError);
      }

      const userId = req.user!.id;
      const { currentPassword, newPassword } = normalizedBody;

      if (!currentPassword || !newPassword) {
        throw new AppError("password lama dan password baru harus diisi", 400);
      }

      await UserService.changeUserPassword(userId, currentPassword, newPassword);

      return res.status(200).json({
        status: "success",
        message: "Password berhasil dirubah",
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const sessions = await UserService.getActiveSessions(userId);
      return res.status(200).json({
        status: "success",
        payload: {
          activeCount: sessions.length,
          httpOnlyCookieActive: Boolean(req.cookies?.refreshToken),
          sessions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async logoutAllSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      await UserService.logoutAllSessions(userId);
      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: env.NODE_ENV === "production" ? "strict" : "lax",
      });

      return res.status(200).json({
        status: "success",
        message: "Semua sesi perangkat berhasil dikeluarkan",
      });
    } catch (error) {
      next(error);
    }
  }

  static async getVouchers(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const data = await UserService.getUserVouchersAndPoints(userId);
      return res.status(200).json({
        status: "success",
        payload: data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async exportData(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const data = await UserService.exportUserData(userId);
      return res.status(200).json({
        status: "success",
        payload: data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { currentPassword, confirmText } = req.body || {};
      await UserService.deleteUserAccount(userId, currentPassword, confirmText);

      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: env.NODE_ENV === "production" ? "strict" : "lax",
      });

      return res.status(200).json({
        status: "success",
        message: "Akun dan data pribadi Anda telah berhasil dihapus.",
      });
    } catch (error) {
      next(error);
    }
  }

  static async submitFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { category, rating, message } = req.body || {};
      const feedback = await UserService.submitFeedback(userId, category, rating, message);
      return res.status(201).json({
        status: "success",
        message: "Terima kasih atas ulasan dan masukan Anda!",
        data: feedback,
      });
    } catch (error) {
      next(error);
    }
  }
}
