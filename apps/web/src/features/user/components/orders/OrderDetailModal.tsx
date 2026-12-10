import React from 'react';
import { Star, MapPin, Truck, Package } from 'lucide-react';
import Modal from '@/components/ui/modal';
import { OrderStatusBadge } from './OrderStatusBadge';
import { getImageUrl } from '@/lib/image-url';
import { OrderDetailModalProps } from '@/types';

// ==========================================
// 1. SUB-KOMPONEN: STATUS & WAKTU PEMESANAN
// ==========================================
interface OrderDetailStatusProps {
  status: string;
  createdAt: any;
}

const OrderDetailStatus: React.FC<OrderDetailStatusProps> = ({ status, createdAt }) => (
  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pb-4 border-b border-gray-100 dark:border-slate-800">
    <div>
      <span className="text-[11px] text-gray-500 block uppercase font-label font-bold">
        Status Transaksi
      </span>
      <div className="mt-1.5">
        <OrderStatusBadge status={status} />
      </div>
    </div>
    <div className="sm:text-right">
      <span className="text-[11px] text-gray-500 block uppercase font-label font-bold">
        Waktu Pemesanan
      </span>
      <span className="font-bold text-gray-900 font-label text-xs sm:text-sm mt-1 block">
        {new Date(createdAt || Date.now()).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </span>
    </div>
  </div>
);

// ==========================================
// 2. SUB-KOMPONEN: ALAMAT PENGIRIMAN
// ==========================================
interface OrderDetailAddressProps {
  address?: any;
}

const OrderDetailAddress: React.FC<OrderDetailAddressProps> = ({ address }) => {
  if (!address) return null;

  const region = [
    address.street_address,
    address.district ? `Kec. ${address.district}` : null,
    address.city,
    address.province,
    address.postal_code,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="pb-4 border-b border-gray-100 dark:border-slate-800 space-y-1.5">
      <div className="flex items-center gap-1.5 text-gray-500 uppercase font-label font-bold text-[11px]">
        <MapPin size={13} className="text-sky-500" />
        <span>Alamat Pengiriman</span>
      </div>
      <p className="text-gray-900 text-sm font-bold">
        {address.recipient_name || address.label || 'Penerima'}
        {address.label && address.recipient_name ? ` (${address.label})` : ''}
        {address.phone ? ` • ${address.phone}` : ''}
      </p>
      <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">{region}</p>
      {address.courier_notes && (
        <p className="text-xs text-gray-500 italic pt-0.5">
          Catatan kurir: {address.courier_notes}
        </p>
      )}
    </div>
  );
};

// ==========================================
// 3. SUB-KOMPONEN: PENGIRIMAN & EKSPEDISI
// ==========================================
interface OrderDetailShippingProps {
  orderStatus: string;
  shipping?: any;
  shippingLabel?: string;
}

const OrderDetailShipping: React.FC<OrderDetailShippingProps> = ({
  orderStatus,
  shipping,
  shippingLabel,
}) => {
  const courierName =
    shipping?.courier?.toUpperCase() ||
    shippingLabel ||
    'JNE / SiCepat Reguler';

  const shippingStatus =
    shipping?.status?.toUpperCase() ||
    (orderStatus === 'shipped'
      ? 'IN TRANSIT'
      : orderStatus === 'completed'
      ? 'DELIVERED'
      : orderStatus === 'packing'
      ? 'PACKING'
      : 'PENDING');

  return (
    <div className="pb-4 border-b border-gray-100 dark:border-slate-800 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-gray-900 dark:text-slate-100 font-bold text-sm">
          <Truck size={15} className="text-gray-500 dark:text-slate-400" />
          <span>Ekspedisi: {courierName}</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700">
          {shippingStatus}
        </span>
      </div>

      {shipping?.tracking_number ? (
        <p className="text-xs text-gray-600 dark:text-slate-400 font-mono">
          No. Resi:{' '}
          <strong className="text-gray-900 dark:text-slate-100 px-2 py-0.5 rounded border border-gray-200 dark:border-slate-700">
            {shipping.tracking_number}
          </strong>
        </p>
      ) : (
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {orderStatus === 'pending'
            ? 'Nomor resi akan diterbitkan setelah pembayaran diverifikasi.'
            : 'Pesanan sedang disiapkan di gudang/toko untuk penyerahan ke kurir.'}
        </p>
      )}
    </div>
  );
};

// ==========================================
// 4. SUB-KOMPONEN: DAFTAR ITEM PRODUK
// ==========================================
interface OrderDetailItemsListProps {
  items: any[];
  totalItemsCount: number;
}

const OrderDetailItemsList: React.FC<OrderDetailItemsListProps> = ({
  items,
  totalItemsCount,
}) => (
  <div className="space-y-3 pt-1">
    <div className="flex items-center justify-between">
      <h4 className="font-bold font-headline uppercase text-xs tracking-wider text-gray-500 flex items-center gap-1.5">
        <Package size={14} />
        <span>Item Produk ({totalItemsCount})</span>
      </h4>
    </div>
    <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
      {items.map((item) => {
        const itemPrice = Number(item.price || item.price_at_purchase || 0);
        const itemQty = Number(item.quantity || 1);
        const itemTotal = itemPrice * itemQty;
        const itemImg = getImageUrl(
          item.img_url || item.Product?.img_url || item.product?.img_url || ''
        );

        return (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-b-0 last:pb-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-13 h-13 rounded-xl bg-[#F1F3F6] dark:bg-[#ECEFF3] overflow-hidden shrink-0 border border-gray-200/80 dark:border-slate-700 flex items-center justify-center p-1">
                <img
                  src={itemImg}
                  alt={item.product_name || item.Product?.name || 'Produk'}
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-900 text-sm line-clamp-1">
                  {item.product_name || item.Product?.name}
                </p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {itemQty} x Rp {itemPrice.toLocaleString('id-ID')}
                  {item.size ? ` (Size: ${item.size})` : ''}
                </p>
              </div>
            </div>
            <span className="font-bold text-gray-900 text-sm font-label shrink-0">
              Rp {itemTotal.toLocaleString('id-ID')}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

// ==========================================
// 5. SUB-KOMPONEN: RINCIAN PEMBAYARAN
// ==========================================
interface OrderDetailPaymentSummaryProps {
  totalItemsCount: number;
  subtotalProducts: number;
  shippingCost: number;
  discountAmount: number;
  voucherCode?: string;
  shippingVoucherCode?: string;
  pointsDiscount: number;
  pointsUsed?: number;
  totalAmount: number;
}

const OrderDetailPaymentSummary: React.FC<OrderDetailPaymentSummaryProps> = ({
  totalItemsCount,
  subtotalProducts,
  shippingCost,
  discountAmount,
  voucherCode,
  shippingVoucherCode,
  pointsDiscount,
  pointsUsed,
  totalAmount,
}) => (
  <div className="border-t border-gray-100 pt-3 space-y-2">
    <div className="flex justify-between text-xs text-gray-600">
      <span>Subtotal Produk ({totalItemsCount} item)</span>
      <span className="font-medium text-gray-900">
        Rp {subtotalProducts.toLocaleString('id-ID')}
      </span>
    </div>
    <div className="flex justify-between text-xs text-gray-600">
      <span>Biaya Pengiriman (Ongkos Kirim)</span>
      <span className="font-medium text-gray-900">
        {shippingCost > 0 ? `Rp ${shippingCost.toLocaleString('id-ID')}` : 'Rp 0'}
      </span>
    </div>

    {discountAmount > 0 && (
      <div className="flex justify-between text-xs text-emerald-600 font-medium">
        <span>Potongan Voucher {voucherCode ? `(${voucherCode})` : ''}</span>
        <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
      </div>
    )}

    {shippingVoucherCode && (
      <div className="flex justify-between text-xs text-emerald-600 font-medium">
        <span>Voucher Subsidi Ongkir ({shippingVoucherCode})</span>
        <span>Aktif</span>
      </div>
    )}

    {pointsDiscount > 0 && (
      <div className="flex justify-between text-xs text-emerald-600 font-medium">
        <span>Potongan Poin Member ({pointsUsed || 0} Pts)</span>
        <span>-Rp {pointsDiscount.toLocaleString('id-ID')}</span>
      </div>
    )}

    <div className="flex justify-between items-center text-sm font-bold pt-2.5 border-t border-gray-100">
      <span className="text-gray-900">Total Pembayaran</span>
      <span className="text-emerald-600 font-headline text-lg">
        Rp {totalAmount.toLocaleString('id-ID')}
      </span>
    </div>
  </div>
);

// ==========================================
// 6. KOMPONEN UTAMA MODAL DETAIL PESANAN
// ==========================================
export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  order,
  onReviewOrder,
}) => {
  if (!order) return null;

  const items = (order.items || (order as any).OrderItems || []) as any[];
  const subtotalProducts = items.reduce(
    (sum, item) =>
      sum + Number(item.price || item.price_at_purchase || 0) * Number(item.quantity || 1),
    0
  );
  const totalItemsCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );
  const shippingCost = Number(order.shipping_cost ?? (order as any).shippingCost ?? 0);
  const totalAmount = Number(
    order.total_amount ?? (order as any).total_price ?? subtotalProducts + shippingCost
  );

  const statusStr = (order.status as string)?.toLowerCase();
  const canReview = (statusStr === 'completed' || statusStr === 'delivered') && Boolean(onReviewOrder);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rincian Pesanan #${order.order_number || order.id}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 font-body text-sm">
        {/* 1. Status & Waktu */}
        <OrderDetailStatus
          status={order.status}
          createdAt={order.created_at || (order as any).createdAt}
        />

        {/* 2. Alamat Pengiriman */}
        <OrderDetailAddress address={order.address} />

        {/* 3. Pengiriman & Ekspedisi */}
        <OrderDetailShipping
          orderStatus={order.status}
          shipping={order.shipping}
          shippingLabel={(order as any).shipping_label || (order as any).courier?.toUpperCase()}
        />

        {/* 4. Daftar Item Produk */}
        <OrderDetailItemsList
          items={items}
          totalItemsCount={totalItemsCount}
        />

        {/* 5. Rincian Pembayaran */}
        <OrderDetailPaymentSummary
          totalItemsCount={totalItemsCount}
          subtotalProducts={subtotalProducts}
          shippingCost={shippingCost}
          discountAmount={Number(order.discount_amount || 0)}
          voucherCode={order.voucher_code}
          shippingVoucherCode={order.shipping_voucher_code}
          pointsDiscount={Number(order.points_discount || 0)}
          pointsUsed={order.points_used}
          totalAmount={totalAmount}
        />

        {canReview && onReviewOrder && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onReviewOrder(order);
              }}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold font-label flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              <Star className="w-4 h-4 fill-white text-white" />
              <span>Beri Ulasan Produk Ini</span>
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OrderDetailModal;
