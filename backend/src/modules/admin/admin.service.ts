import { AppError } from "../../utils/appError.js";
import { AdminModel } from "./admin.model.js";
import {
  CategoryRange,
  CreateVoucherInput,
  DashboardQueryOptions,
  SalesRange,
  TopProductsRange,
  UpsertStoreAddressInput,
} from "./admin.types.js";

const VALID_SALES_RANGES: SalesRange[] = ["weekly", "monthly", "yearly"];
const VALID_CAT_RANGES: CategoryRange[] = ["weekly", "monthly", "all"];
const VALID_TOP_RANGES: TopProductsRange[] = ["weekly", "monthly", "quarterly", "all"];

export class AdminService {
  static async getDashboardOverview(options: DashboardQueryOptions) {
    const salesRange = VALID_SALES_RANGES.includes(options.salesRange as SalesRange)
      ? (options.salesRange as SalesRange)
      : "weekly";
    const categoryRange = VALID_CAT_RANGES.includes(options.categoryRange as CategoryRange)
      ? (options.categoryRange as CategoryRange)
      : "monthly";
    const topRange = VALID_TOP_RANGES.includes(options.topRange as TopProductsRange)
      ? (options.topRange as TopProductsRange)
      : "weekly";

    return await AdminModel.getDashboardStats({
      salesRange,
      categoryRange,
      topRange,
      orderStatus: options.orderStatus,
      search: options.search,
    });
  }

  static async getAuditLogs(limit = 50, offset = 0) {
    const safeLimit = Math.min(200, Math.max(1, limit));
    const safeOffset = Math.max(0, offset);
    return await AdminModel.getAuditLogs(safeLimit, safeOffset);
  }

  static async exportAuditLogsCsv(limit = 200): Promise<string> {
    const { logs } = await AdminModel.getAuditLogs(Math.min(500, Math.max(1, limit)), 0);
    const header = ["ID", "Timestamp", "Actor", "Action", "Method", "Target", "StatusCode", "IP"];
    const escapeCsv = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const lines = logs.map((l) =>
      [
        l.id,
        l.created_at ? new Date(l.created_at).toISOString() : "",
        l.actor,
        l.action,
        l.method,
        l.target,
        l.status_code,
        l.ip_address,
      ]
        .map(escapeCsv)
        .join(",")
    );

    return [header.join(","), ...lines].join("\n");
  }

  static async getVouchers(options?: { page?: number; limit?: number; search?: string }) {
    const { vouchers, total, page, totalPages } = await AdminModel.getVouchersPaginated(options);
    const formatted = vouchers.map((v) => {
      const hasQuota = v.quota !== null && v.quota > 0;
      const progress = hasQuota
        ? Math.min(100, Math.round((v.used_count / (v.quota as number)) * 100))
        : Math.min(100, v.used_count > 0 ? 45 : 0);
      const usedLabel = hasQuota
        ? `${v.used_count} / ${v.quota}${v.used_count >= (v.quota as number) ? " (Full)" : ""}`
        : `${v.used_count} / Tak Terbatas`;

      return {
        id: v.id,
        code: v.code,
        desc: v.description,
        type: v.discount_type,
        discount: v.discount_label,
        discountValue: v.discount_value,
        minPurchase: v.min_purchase,
        quota: v.quota,
        usedCount: v.used_count,
        used: usedLabel,
        progress,
        period: v.period_label,
        active: v.is_active,
        distributionType: v.distribution_type || "all_users",
        targetUserId: v.target_user_id || null,
        createdAt: v.created_at,
      };
    });
    return {
      vouchers: formatted,
      total,
      page,
      totalPages,
    };
  }

  static async createVoucher(input: CreateVoucherInput) {
    if (!input.code || !input.code.trim()) {
      throw new AppError("Kode voucher wajib diisi", 400);
    }

    try {
      const created = await AdminModel.createVoucher(input);
      const hasQuota = created.quota !== null && created.quota > 0;
      return {
        id: created.id,
        code: created.code,
        desc: created.description,
        type: created.discount_type,
        discount: created.discount_label,
        discountValue: created.discount_value,
        minPurchase: created.min_purchase,
        quota: created.quota,
        usedCount: 0,
        used: hasQuota ? `0 / ${created.quota}` : "0 / Tak Terbatas",
        progress: 0,
        period: created.period_label,
        active: created.is_active,
        distributionType: created.distribution_type || "all_users",
        targetUserId: created.target_user_id || null,
        createdAt: created.created_at,
      };
    } catch (err: any) {
      if (err?.code === "P2010" || String(err?.message || "").includes("duplicate key")) {
        throw new AppError(`Kode voucher '${input.code.trim().toUpperCase()}' sudah ada`, 409);
      }
      throw err;
    }
  }

  static async updateVoucher(voucherId: number, input: Partial<CreateVoucherInput>) {
    if (!Number.isFinite(voucherId)) {
      throw new AppError("ID voucher tidak valid", 400);
    }
    if (input.code !== undefined && !input.code.trim()) {
      throw new AppError("Kode voucher tidak boleh kosong", 400);
    }
    try {
      const updated = await AdminModel.updateVoucher(voucherId, input);
      if (!updated) {
        throw new AppError("Voucher tidak ditemukan", 404);
      }
      const hasQuota = updated.quota !== null && updated.quota > 0;
      const progress = hasQuota
        ? Math.min(100, Math.round((updated.used_count / (updated.quota as number)) * 100))
        : Math.min(100, updated.used_count > 0 ? 45 : 0);

      return {
        id: updated.id,
        code: updated.code,
        desc: updated.description,
        type: updated.discount_type,
        discount: updated.discount_label,
        discountValue: updated.discount_value,
        minPurchase: updated.min_purchase,
        quota: updated.quota,
        usedCount: updated.used_count,
        used: hasQuota ? `${updated.used_count} / ${updated.quota}` : `${updated.used_count} / Tak Terbatas`,
        progress,
        period: updated.period_label,
        active: updated.is_active,
        createdAt: updated.created_at,
      };
    } catch (err: any) {
      if (err?.code === "P2010" || String(err?.message || "").includes("duplicate key")) {
        throw new AppError(`Kode voucher '${input.code?.trim().toUpperCase()}' sudah ada`, 409);
      }
      throw err;
    }
  }

  static async toggleVoucherStatus(voucherId: number) {
    if (!Number.isFinite(voucherId)) {
      throw new AppError("ID voucher tidak valid", 400);
    }
    const updated = await AdminModel.toggleVoucherStatus(voucherId);
    if (!updated) {
      throw new AppError("Voucher tidak ditemukan", 404);
    }
    const hasQuota = updated.quota !== null && updated.quota > 0;
    const progress = hasQuota
      ? Math.min(100, Math.round((updated.used_count / (updated.quota as number)) * 100))
      : Math.min(100, updated.used_count > 0 ? 45 : 0);

    return {
      id: updated.id,
      code: updated.code,
      desc: updated.description,
      type: updated.discount_type,
      discount: updated.discount_label,
      discountValue: updated.discount_value,
      minPurchase: updated.min_purchase,
      quota: updated.quota,
      usedCount: updated.used_count,
      used: hasQuota ? `${updated.used_count} / ${updated.quota}` : `${updated.used_count} / Tak Terbatas`,
      progress,
      period: updated.period_label,
      active: updated.is_active,
      createdAt: updated.created_at,
    };
  }

  static async deleteVoucher(voucherId: number) {
    if (!Number.isFinite(voucherId)) {
      throw new AppError("ID voucher tidak valid", 400);
    }
    const deleted = await AdminModel.deleteVoucher(voucherId);
    if (!deleted) {
      throw new AppError("Voucher tidak ditemukan", 404);
    }
    return true;
  }

  static async getCustomers(options?: { page?: number; limit?: number; search?: string }) {
    return await AdminModel.getCustomers(options);
  }

  static async getFeedbacks(options?: { page?: number; limit?: number; category?: string }) {
    return await AdminModel.getFeedbacks(options);
  }

  static async getStoreAddress() {
    const addresses = await AdminModel.getAllStoreAddresses();
    const activeConfigured = addresses.filter(
      (b) => b.is_active && b.street_address && b.postal_code && b.city
    );
    const primaryAddress =
      activeConfigured.find((b) => b.is_primary) || activeConfigured[0] || addresses[0] || null;

    return {
      is_configured: activeConfigured.length > 0,
      address: primaryAddress,
      addresses,
    };
  }

  static async updateStoreAddress(input: UpsertStoreAddressInput) {
    if (!input.store_name?.trim() || !input.street_address?.trim() || !input.city?.trim() || !input.postal_code?.trim()) {
      throw new AppError("Nama cabang/toko, alamat lengkap, kota, dan kode pos wajib diisi", 400);
    }
    if (!input.contact_name?.trim() || !input.contact_phone?.trim()) {
      throw new AppError("Nama kontak PIC dan nomor telepon toko wajib diisi", 400);
    }

    await AdminModel.upsertStoreAddress(input);
    return await AdminService.getStoreAddress();
  }

  static async createStoreBranch(input: UpsertStoreAddressInput) {
    if (!input.store_name?.trim() || !input.street_address?.trim() || !input.city?.trim() || !input.postal_code?.trim()) {
      throw new AppError("Nama cabang/toko, alamat lengkap, kota, dan kode pos wajib diisi", 400);
    }
    if (!input.contact_name?.trim() || !input.contact_phone?.trim()) {
      throw new AppError("Nama kontak PIC dan nomor telepon toko wajib diisi", 400);
    }

    const created = await AdminModel.createStoreAddress(input);
    const overview = await AdminService.getStoreAddress();
    return { ...overview, branch: created };
  }

  static async updateStoreBranch(id: number, input: UpsertStoreAddressInput) {
    if (!Number.isFinite(id)) throw new AppError("ID cabang tidak valid", 400);
    if (!input.store_name?.trim() || !input.street_address?.trim() || !input.city?.trim() || !input.postal_code?.trim()) {
      throw new AppError("Nama cabang/toko, alamat lengkap, kota, dan kode pos wajib diisi", 400);
    }
    if (!input.contact_name?.trim() || !input.contact_phone?.trim()) {
      throw new AppError("Nama kontak PIC dan nomor telepon toko wajib diisi", 400);
    }

    const updated = await AdminModel.updateStoreAddressById(id, input);
    if (!updated) throw new AppError("Cabang toko tidak ditemukan", 404);
    const overview = await AdminService.getStoreAddress();
    return { ...overview, branch: updated };
  }

  static async setPrimaryStoreBranch(id: number) {
    if (!Number.isFinite(id)) throw new AppError("ID cabang tidak valid", 400);
    const updated = await AdminModel.setPrimaryStoreAddress(id);
    if (!updated) throw new AppError("Cabang toko tidak ditemukan", 404);
    const overview = await AdminService.getStoreAddress();
    return { ...overview, branch: updated };
  }

  static async toggleStoreBranchActive(id: number) {
    if (!Number.isFinite(id)) throw new AppError("ID cabang tidak valid", 400);
    const updated = await AdminModel.toggleStoreAddressActive(id);
    if (!updated) throw new AppError("Cabang toko tidak ditemukan", 404);
    const overview = await AdminService.getStoreAddress();
    return { ...overview, branch: updated };
  }

  static async deleteStoreBranch(id: number) {
    if (!Number.isFinite(id)) throw new AppError("ID cabang tidak valid", 400);
    const deleted = await AdminModel.deleteStoreAddress(id);
    if (!deleted) throw new AppError("Cabang toko tidak ditemukan", 404);
    return await AdminService.getStoreAddress();
  }
}
