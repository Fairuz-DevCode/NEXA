import { Request, Response, NextFunction } from "express";
import { AdminService } from "./admin.service.js";
import { CategoryRange, SalesRange, TopProductsRange } from "./admin.types.js";

export class AdminController {
  static async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const salesRange = (req.query.salesRange as SalesRange) || "weekly";
      const categoryRange = (req.query.categoryRange as CategoryRange) || "monthly";
      const topRange = (req.query.topRange as TopProductsRange) || "weekly";
      const orderStatus = (req.query.orderStatus as string) || "all";
      const search = (req.query.search as string) || "";

      const dashboard = await AdminService.getDashboardOverview({
        salesRange,
        categoryRange,
        topRange,
        orderStatus,
        search,
      });

      return res.status(200).json({
        status: "success",
        message: "Admin dashboard metrics retrieved successfully",
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 50;
      const offset = req.query.offset ? parseInt(String(req.query.offset), 10) : 0;

      const data = await AdminService.getAuditLogs(limit, offset);
      return res.status(200).json({
        status: "success",
        message: "Audit logs retrieved successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async exportAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const csv = await AdminService.exportAuditLogsCsv(200);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="nexa-audit-logs.csv"');
      return res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  static async getVouchers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 10;
      const search = (req.query.search as string) || "";
      const result = await AdminService.getVouchers({ page, limit, search });
      return res.status(200).json({
        status: "success",
        message: "Vouchers retrieved successfully",
        data: result.vouchers,
        pagination: {
          total: result.total,
          page: result.page,
          limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createVoucher(req: Request, res: Response, next: NextFunction) {
    try {
      const voucher = await AdminService.createVoucher(req.body);
      return res.status(201).json({
        status: "success",
        message: "Voucher created successfully",
        data: voucher,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateVoucher(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const voucher = await AdminService.updateVoucher(id, req.body);
      return res.status(200).json({
        status: "success",
        message: "Voucher updated successfully",
        data: voucher,
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleVoucher(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const voucher = await AdminService.toggleVoucherStatus(id);
      return res.status(200).json({
        status: "success",
        message: "Voucher status updated successfully",
        data: voucher,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteVoucher(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      await AdminService.deleteVoucher(id);
      return res.status(200).json({
        status: "success",
        message: "Voucher deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 10;
      const search = (req.query.search as string) || "";
      const result = await AdminService.getCustomers({ page, limit, search });
      return res.status(200).json({
        status: "success",
        message: "Customers retrieved successfully",
        data: result.customers,
        pagination: {
          total: result.total,
          page: result.page,
          limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getFeedbacks(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(String(req.query.page), 10) : 1;
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 6;
      const category = (req.query.category as string) || "";
      const result = await AdminService.getFeedbacks({ page, limit, category });
      return res.status(200).json({
        status: "success",
        message: "Feedbacks retrieved successfully",
        data: result.feedbacks,
        stats: result.stats,
        pagination: {
          total: result.total,
          page: result.page,
          limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getStoreAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.getStoreAddress();
      return res.status(200).json({
        status: "success",
        message: "Store address retrieved successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStoreAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.updateStoreAddress(req.body);
      return res.status(200).json({
        status: "success",
        message: "Store address updated successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createStoreBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.createStoreBranch(req.body);
      return res.status(201).json({
        status: "success",
        message: "Store branch created successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStoreBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const data = await AdminService.updateStoreBranch(id, req.body);
      return res.status(200).json({
        status: "success",
        message: "Store branch updated successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async setPrimaryStoreBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const data = await AdminService.setPrimaryStoreBranch(id);
      return res.status(200).json({
        status: "success",
        message: "Primary store branch updated successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleStoreBranchActive(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const data = await AdminService.toggleStoreBranchActive(id);
      return res.status(200).json({
        status: "success",
        message: "Store branch status updated successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteStoreBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id), 10);
      const data = await AdminService.deleteStoreBranch(id);
      return res.status(200).json({
        status: "success",
        message: "Store branch deleted successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
