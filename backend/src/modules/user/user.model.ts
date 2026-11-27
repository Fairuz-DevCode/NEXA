import prisma from "../../config/prisma.js";
import { UserProfileResponse, UpdateProfileDTO } from "./user.types.js";

const userProfileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatar_url: true,
  gender: true,
  birth_date: true,
  preferred_shoe_size: true,
  preferred_clothing_size: true,
  preferred_style: true,
  notification_prefs: true,
  loyalty_points: true,
  role: true,
  is_two_factor_enabled: true,
  created_at: true,
};

export class UserModel {
  static async getUserById(id: number): Promise<UserProfileResponse | null> {
    const user = await prisma.users.findFirst({
      where: { id, deleted_at: null },
      select: {
        ...userProfileSelect,
        password: true,
      },
    });
    if (!user) return null;
    const { password, ...rest } = user;
    return {
      ...rest,
      has_password: Boolean(password && password.length > 0),
    };
  }

  static async getPasswordById(id: number): Promise<{ id: number; password: string } | null> {
    return await prisma.users.findFirst({
      where: { id, deleted_at: null },
      select: {
        id: true,
        password: true,
      },
    });
  }

  static async updateProfile(id: number, data: UpdateProfileDTO): Promise<UserProfileResponse | null> {
    return await prisma.users.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.gender !== undefined && { gender: data.gender }),
        ...(data.birth_date !== undefined && { birth_date: data.birth_date }),
        ...(data.preferred_shoe_size !== undefined && { preferred_shoe_size: data.preferred_shoe_size }),
        ...(data.preferred_clothing_size !== undefined && { preferred_clothing_size: data.preferred_clothing_size }),
        ...(data.preferred_style !== undefined && { preferred_style: data.preferred_style }),
        ...(data.notification_prefs !== undefined && { notification_prefs: data.notification_prefs as any }),
      },
      select: userProfileSelect,
    });
  }

  static async updateAvatar(id: number | string, avatarUrl: string): Promise<UserProfileResponse | null> {
    return await prisma.users.update({
      where: { id: Number(id) },
      data: { avatar_url: avatarUrl },
      select: userProfileSelect,
    });
  }

  static async updatePassword(id: number, hashedPassword: string): Promise<any> {
    return await prisma.users.update({
      where: { id },
      data: {
        password: hashedPassword,
      },
    });
  }

  static async getActiveSessions(userId: number) {
    return await prisma.refresh_tokens.findMany({
      where: {
        user_id: userId,
        expires_at: { gt: new Date() },
      },
      select: {
        id: true,
        created_at: true,
        expires_at: true,
      },
      orderBy: { created_at: "desc" },
    });
  }

  static async exportUserData(userId: number) {
    const [user, addresses, orders, wishlists] = await Promise.all([
      prisma.users.findFirst({
        where: { id: userId, deleted_at: null },
        select: userProfileSelect,
      }),
      prisma.addresses.findMany({
        where: { user_id: userId, deleted_at: null },
        orderBy: { id: "asc" },
      }),
      prisma.orders.findMany({
        where: { user_id: userId },
        include: { order_items: true },
        orderBy: { created_at: "desc" },
      }),
      prisma.wishlists.findMany({
        where: { user_id: userId },
        include: {
          products: {
            select: { id: true, name: true, slug: true, price: true },
          },
        },
      }),
    ]);

    return {
      exported_at: new Date().toISOString(),
      account: user,
      addresses,
      orders,
      wishlists,
    };
  }

  static async softDeleteAndAnonymize(userId: number): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.refresh_tokens.deleteMany({ where: { user_id: userId } });
      await tx.wishlists.deleteMany({ where: { user_id: userId } });
      await tx.addresses.updateMany({
        where: { user_id: userId, deleted_at: null },
        data: { deleted_at: new Date() },
      });
      await tx.users.update({
        where: { id: userId },
        data: {
          name: `Deleted User #${userId}`,
          email: `deleted_${userId}_${Date.now()}@deleted.local`,
          phone: null,
          avatar_url: null,
          google_id: null,
          is_two_factor_enabled: false,
          two_factor_secret: null,
          notification_prefs: null as any,
          deleted_at: new Date(),
        },
      });
    });
  }

  static async createFeedback(userId: number, category: string, rating: number, message: string) {
    return await (prisma as any).feedbacks.create({
      data: {
        user_id: userId,
        category: category || "Umum",
        rating: Number(rating) || 5,
        message: message.trim(),
      },
    });
  }
}
