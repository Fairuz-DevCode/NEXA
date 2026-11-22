import prisma from "../../config/prisma.js";
import { ShippingModel } from "./shipping.model.js";
import { OrderModel } from "../order/order.model.js";
import { UpdateShippingDTO, CalculateShippingDTO, ShippingResponse } from "./shipping.types.js";
import { BiteshipService } from "./biteship.service.js";
import env from "../../config/env.js";
import { AppError } from "../../utils/appError.js";

export class ShippingServices {
  static async updateShippingStatus(orderId: number, { courier, tracking_number, shipping_status }: UpdateShippingDTO): Promise<ShippingResponse> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    if (order.status !== "paid" && order.status !== "shipped" && order.status !== "completed") {
      throw new AppError("Order must be paid before updating shipping status", 400);
    }

    return await prisma.$transaction(async (tx) => {
      const dbStatus = shipping_status === "shipped" ? "in_transit" : shipping_status;

      const shipping = await ShippingModel.upsertShipping(tx, orderId, {
        courier,
        tracking_number,
        shipping_status: dbStatus,
      });

      await OrderModel.updateOrderStatus(tx, orderId, "shipped");

      return {
        order_id: Number(shipping.order_id),
        courier: shipping.courier,
        tracking_number: shipping.tracking_number,
        shipping_status: shipping_status === "in_transit" ? "shipped" : shipping.shipping_status,
        shipped_at: shipping.shipped_at || new Date().toISOString(),
      };
    });
  }

  static async getShippingDetail(userId: number, orderId: number, userRole = "customer"): Promise<ShippingResponse> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order || (order.user_id !== userId && userRole !== "admin")) {
      throw new AppError("Shipping information not found", 404);
    }

    const shipping = await ShippingModel.getShippingByOrderId(null, orderId);
    if (!shipping) {
      throw new AppError("Shipping information not found", 404);
    }

    return {
      order_id: Number(shipping.order_id),
      courier: shipping.courier === "PENDING" ? null : shipping.courier,
      tracking_number: shipping.tracking_number,
      shipping_status: shipping.shipping_status === "in_transit" ? "shipped" : shipping.shipping_status,
      shipped_at: shipping.shipped_at,
      delivered_at: shipping.shipping_status === "delivered" ? shipping.shipped_at : null,
    };
  }

  static async confirmOrderReceived(userId: number, orderId: number): Promise<any> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order || order.user_id !== userId) {
      throw new AppError("Order not found", 404);
    }

    const shipping = await ShippingModel.getShippingByOrderId(null, orderId);
    if (!shipping || (shipping.shipping_status !== "in_transit" && shipping.shipping_status !== "shipped" && order.status !== "shipped")) {
      throw new AppError("Cannot complete order before it is shipped", 400);
    }

    return await prisma.$transaction(async (tx) => {
      await ShippingModel.markAsDelivered(tx, orderId);
      await OrderModel.updateOrderStatus(tx, orderId, "completed");

      const deliveredAt = new Date().toISOString();
      return {
        order_id: Number(orderId),
        shipping_status: "delivered",
        order_status: "completed",
        delivered_at: deliveredAt,
      };
    });
  }

  static async calculateShippingCost(params: CalculateShippingDTO): Promise<any> {
    let destLat = params.destination_latitude;
    let destLng = params.destination_longitude;
    let destPostal = params.destination_postal_code;

    if (params.address_id) {
      const address = await prisma.addresses.findUnique({
        where: { id: Number(params.address_id) },
      });
      if (address) {
        destLat = address.latitude ?? destLat;
        destLng = address.longitude ?? destLng;
        destPostal = address.postal_code ?? destPostal;
      }
    }

    const rates = await BiteshipService.calculateRates({
      destination_latitude: destLat,
      destination_longitude: destLng,
      destination_postal_code: destPostal,
      items: params.items,
    });

    const courierKeyword = (params.courier || "jne").toLowerCase();
    const matched =
      rates.find(
        (r) =>
          r.courier_name.toLowerCase().includes(courierKeyword) ||
          r.courier_code.toLowerCase().includes(courierKeyword)
      ) || rates[0];

    return {
      courier: matched?.courier_name || params.courier || "JNE",
      service: matched?.service_name || "Reguler",
      cost: matched?.price || 20000,
      estimated_days: matched?.duration || "1-3 hari",
      options: rates,
    };
  }

  static async getShippingLabelHtml(orderId: number): Promise<string> {
    const order = await prisma.orders.findUnique({
      where: { id: Number(orderId) },
      include: {
        addresses: true,
        order_items: {
          include: {
            products: true,
          },
        },
        shippings: true,
      },
    });

    if (!order) {
      throw new AppError("Order tidak ditemukan", 404);
    }

    const user = await prisma.users.findUnique({
      where: { id: order.user_id },
    });

    let shipping = order.shippings[0];
    let trackingNumber = shipping?.tracking_number;

    if (!trackingNumber) {
      const booked = await BiteshipService.createOrder({
        order_id: order.id,
        order_number: order.order_number,
        recipient_name: user?.name || "Pelanggan",
        recipient_phone: order.addresses?.phone || user?.phone || "08123456789",
        destination_address: `${order.addresses?.street_address || ""}, ${order.addresses?.city || ""}`,
        destination_postal_code: order.addresses?.postal_code || "61116",
        destination_latitude: order.addresses?.latitude,
        destination_longitude: order.addresses?.longitude,
        courier_company: shipping?.courier_name || "jne",
        courier_type: "reg",
        items: order.order_items.map((it: any) => ({
          name: it.product_name || it.products?.name || "Footwear",
          quantity: it.quantity,
          price: Number(it.price || 0),
        })),
      });

      trackingNumber = booked.tracking_number;

      if (shipping) {
        shipping = await prisma.shippings.update({
          where: { id: shipping.id },
          data: {
            tracking_number: trackingNumber,
            shipping_status: "in_transit",
            shipped_at: new Date(),
          },
        });
      } else {
        shipping = await prisma.shippings.create({
          data: {
            order_id: order.id,
            courier_name: "JNE",
            tracking_number: trackingNumber,
            shipping_status: "in_transit",
            shipped_at: new Date(),
          },
        });
      }
    }

    return BiteshipService.renderThermalLabelHtml({
      tracking_number: trackingNumber,
      courier_name: shipping?.courier_name || "JNE",
      courier_service: "REGULER",
      order_number: order.order_number,
      order_date: new Date(order.created_at || Date.now()).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      sender_name: env.BITESHIP_ORIGIN_CONTACT_NAME || "NEXA Streetwear Warehouse",
      sender_phone: env.BITESHIP_ORIGIN_CONTACT_PHONE || "081234567890",
      sender_address: env.BITESHIP_ORIGIN_ADDRESS || "Jl. Veteran No. 88, Gresik, Jawa Timur",
      recipient_name: user?.name || "Pelanggan",
      recipient_phone: order.addresses?.phone || user?.phone || "-",
      recipient_address: order.addresses?.street_address || "-",
      recipient_city: order.addresses?.city || "Kota",
      recipient_postal_code: order.addresses?.postal_code || "-",
      items: order.order_items.map((it: any) => ({
        name: it.product_name || it.products?.name || "Produk Nexa",
        quantity: it.quantity,
        size: it.size || "Standard",
      })),
      total_amount: Number(order.total_amount),
      weight: 1000 * Math.max(1, order.order_items.length),
    });
  }
}
