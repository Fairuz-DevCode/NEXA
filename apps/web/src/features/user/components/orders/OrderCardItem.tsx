import React from 'react';
import { Eye, CheckCircle2, Star, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { Price, ProductImage } from '@/components/shared';
import { formatRupiah } from '@/lib/currency';
import { OrderStatusBadge } from './OrderStatusBadge';
import {
  OrderCardItemProps,
  OrderCardHeaderProps,
  OrderItemRowProps,
  OrderCardProductsListProps,
  OrderCardFooterProps,
} from '@/types';

// ==========================================
// HELPER FORMAT TANGGAL
// ==========================================
const formatOrderDate = (rawDate: any): string => {
  return new Date(rawDate || Date.now()).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ==========================================
// 1. SUB-KOMPONEN: HEADER KARTU (ORDER #, TANGGAL & STATUS)
// ==========================================
const OrderCardHeader: React.FC<OrderCardHeaderProps> = ({
  orderNumber,
  orderDate,
  status,
  hasItems,
}) => (
  <div
    className={`flex flex-wrap items-center justify-between pb-3 border-b border-gray-100 gap-2 ${
      hasItems ? 'mb-3' : ''
    }`}
  >
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold font-headline text-gray-900">
        Order #{orderNumber}
      </span>
      <span className="text-xs text-gray-400">•</span>
      <span className="text-xs text-gray-500 font-label">{orderDate}</span>
    </div>
    <div>
      <OrderStatusBadge status={status} />
    </div>
  </div>
);

// ==========================================
// 2. SUB-KOMPONEN: DAFTAR PREVIEW PRODUK
// ==========================================
const OrderItemRow: React.FC<OrderItemRowProps> = ({ item }) => {
  const imageUrl = item.img_url || item.product_img_url || item.Product?.img_url || '';
  const productName = item.product_name || item.Product?.name || 'Streetwear Item';
  const price = item.price || item.price_at_purchase || 0;

  return (
    <div className="flex items-center gap-3.5">
      <div className="w-14 h-14 rounded-xl bg-[#F1F3F6] dark:bg-[#ECEFF3] overflow-hidden shrink-0 border border-gray-200/80 dark:border-slate-700 flex items-center justify-center p-1.5">
        <ProductImage
          src={imageUrl}
          alt={productName}
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-gray-900 truncate">
          {productName}
        </h4>
        <div className="flex items-center gap-2 mt-1">
          {item.size && (
            <span className="text-[11px] font-label font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
              Size {item.size}
            </span>
          )}
          <span className="text-[11px] text-gray-500 font-label">
            {item.quantity} x {formatRupiah(price)}
          </span>
        </div>
      </div>
    </div>
  );
};

const OrderCardProductsList: React.FC<OrderCardProductsListProps> = ({ items }) => {
  if (!items || items.length === 0) return null;

  const previewItems = items.slice(0, 3);
  const remainingCount = items.length - 3;

  return (
    <div className="space-y-3 mb-4">
      {previewItems.map((item: any) => (
        <OrderItemRow key={item.id} item={item} />
      ))}
      {remainingCount > 0 && (
        <p className="text-xs text-gray-400 italic pl-1">
          +{remainingCount} produk lainnya...
        </p>
      )}
    </div>
  );
};

// ==========================================
// 3. SUB-KOMPONEN: FOOTER & TOMBOL AKSI
// ==========================================
const OrderCardFooter: React.FC<OrderCardFooterProps> = ({
  orderId,
  totalAmount,
  status,
  hasItems,
  order,
  onViewDetail,
  onCompleteOrder,
  onCancel,
  onReviewOrder,
}) => {
  const normalizedStatus = (status || '').toUpperCase();
  const navigate = useNavigate();

  return (
    <div
      className={`flex flex-wrap items-center justify-between pt-3 gap-3 ${
        hasItems ? 'border-t border-gray-100' : ''
      }`}
    >
      <div>
        <span className="text-[11px] text-gray-400 block font-label uppercase tracking-wider">
          Total Pesanan
        </span>
        <Price amount={totalAmount} size="md" className="font-headline text-gray-900" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewDetail(orderId)}
          icon={Eye}
        >
          Detail
        </Button>

        {normalizedStatus === 'SHIPPED' && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => onCompleteOrder(orderId)}
            icon={CheckCircle2}
          >
            Pesanan Diterima
          </Button>
        )}

        {(normalizedStatus === 'COMPLETED' || normalizedStatus === 'DELIVERED') && onReviewOrder && (
          <Button
            type="button"
            variant="blue"
            size="sm"
            onClick={() => onReviewOrder(order)}
            icon={Star}
          >
            Beri Ulasan
          </Button>
        )}

        {normalizedStatus === 'PENDING' && (
          <Button
            type="button"
            variant="blue"
            size="sm"
            onClick={() => navigate(`/checkout?payOrderId=${orderId}`)}
            icon={CreditCard}
          >
            Bayar Sekarang
          </Button>
        )}

        {normalizedStatus === 'PENDING' && onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-rose-600 border-rose-200 hover:bg-rose-50"
            onClick={() => onCancel(orderId)}
          >
            Batalkan
          </Button>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 4. KOMPONEN UTAMA (ORKESTRATOR DI PALING BAWAH)
// ==========================================
export const OrderCardItem: React.FC<OrderCardItemProps> = ({
  order,
  onViewDetail,
  onCompleteOrder,
  onCancel,
  onReviewOrder,
}) => {
  const items = order.items || order.OrderItems || [];
  const totalAmount = Number(order.total_amount || order.total_price || 0);
  const orderDate = formatOrderDate(order.created_at || order.createdAt);
  const orderNumber = order.order_number || String(order.id);
  const hasItems = items.length > 0;

  return (
    <div className="border border-gray-200 rounded-2xl p-5 hover:border-gray-400 hover:shadow-xs transition-all bg-white">
      {/* 1. Header Bar */}
      <OrderCardHeader
        orderNumber={orderNumber}
        orderDate={orderDate}
        status={order.status}
        hasItems={hasItems}
      />

      {/* 2. Daftar Preview Produk */}
      <OrderCardProductsList items={items} />

      {/* 3. Footer & Action Buttons */}
      <OrderCardFooter
        orderId={order.id}
        totalAmount={totalAmount}
        status={order.status}
        hasItems={hasItems}
        order={order}
        onViewDetail={onViewDetail}
        onCompleteOrder={onCompleteOrder}
        onCancel={onCancel}
        onReviewOrder={onReviewOrder}
      />
    </div>
  );
};

export default OrderCardItem;
