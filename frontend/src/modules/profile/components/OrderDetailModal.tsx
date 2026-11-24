import React from 'react';
import { Truck } from 'lucide-react';
import Modal from '../../../shared/components/Modal';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderDetailModalProps } from '../../../types';

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  if (!order) return null;

  const items = (order.items || order.OrderItems || []) as any[];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rincian Pesanan #${order.order_number || order.id}`}
    >
      <div className="space-y-4 font-body text-xs">
        {/* Status & Info Bar */}
        <div className="flex justify-between items-center bg-gray-50 p-3.5 rounded-xl border border-gray-100">
          <div>
            <span className="text-[11px] text-gray-500 block uppercase font-label">Status Transaksi</span>
            <div className="mt-1">
              <OrderStatusBadge status={order.status} />
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-gray-500 block uppercase font-label">Waktu Pemesanan</span>
            <span className="font-bold text-gray-900 font-label">
              {new Date(order.created_at || order.createdAt || Date.now()).toLocaleDateString(
                'id-ID',
                {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                }
              )}
            </span>
          </div>
        </div>

        {/* Ekspedisi & Resi */}
        {order.shipping && (
          <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-purple-900 font-bold">
              <Truck size={14} />
              <span>Ekspedisi: {order.shipping.courier?.toUpperCase() || 'JNE / SiCepat'}</span>
            </div>
            {order.shipping.tracking_number && (
              <p className="text-[11px] text-gray-600 font-mono">
                No. Resi: <strong className="text-gray-900">{order.shipping.tracking_number}</strong>
              </p>
            )}
          </div>
        )}

        {/* Daftar Produk */}
        <div>
          <h4 className="font-bold mb-2 font-headline uppercase text-[11px] tracking-wider text-gray-500">
            Item Produk
          </h4>
          <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                    <img
                      src={getImageUrl(item.img_url || item.Product?.img_url || '')}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-xs line-clamp-1">
                      {item.product_name || item.Product?.name}
                    </p>
                    <p className="text-gray-500 text-[11px]">
                      {item.quantity} x Rp {Number(item.price || item.price_at_purchase || 0).toLocaleString('id-ID')}
                      {item.size ? ` (Size: ${item.size})` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-gray-900 text-xs font-label">
                  Rp {(Number(item.price || item.price_at_purchase || 0) * item.quantity).toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Alamat Pengiriman */}
        {order.address && (
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
            <h4 className="font-bold text-gray-900 mb-1 font-headline uppercase text-[11px] text-gray-500">
              Alamat Pengiriman
            </h4>
            <p className="text-gray-800 text-xs">
              <strong>{order.address.label || 'Penerima'}</strong> - {order.address.phone}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">
              {order.address.street_address}, {order.address.city}, {order.address.postal_code}
            </p>
          </div>
        )}

        {/* Total Rincian */}
        <div className="border-t border-gray-100 pt-3 space-y-1.5">
          <div className="flex justify-between text-gray-600">
            <span>Ongkos Kirim</span>
            <span>
              {order.shipping_cost
                ? `Rp ${Number(order.shipping_cost).toLocaleString('id-ID')}`
                : 'Gratis'}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm font-bold pt-1.5 border-t border-gray-100">
            <span>Total Pembayaran</span>
            <span className="text-emerald-600 font-headline text-base">
              Rp {Number(order.total_amount || order.total_price || 0).toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};
