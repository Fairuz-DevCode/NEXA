import React from 'react';
import { Eye, CheckCircle2, Star } from 'lucide-react';
import { Button, Price, ProductImage, formatRupiah } from '../../../../shared';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderCardItemProps } from '../../../../types';

export const OrderCardItem: React.FC<OrderCardItemProps> = ({
  order,
  onViewDetail,
  onCompleteOrder,
  onCancel,
  onReviewOrder,
}) => {
  const items = order.items || order.OrderItems || [];
  const totalAmount = Number(order.total_amount || order.total_price || 0);
  const orderDate = new Date(order.created_at || order.createdAt || Date.now()).toLocaleDateString(
    'id-ID',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  const status = (order.status || '').toUpperCase();

  return (
    <div className="border border-gray-200 rounded-2xl p-5 hover:border-gray-400 hover:shadow-xs transition-all bg-white">
      {/* Order Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between pb-3 border-b border-gray-100 gap-2 ${
          items.length > 0 ? 'mb-3' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold font-headline text-gray-900">
            Order #{order.order_number || order.id}
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500 font-label">{orderDate}</span>
        </div>
        <div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Products List Preview */}
      {items.length > 0 && (
        <div className="space-y-3 mb-4">
          {items.slice(0, 3).map((item: any) => (
            <div key={item.id} className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl bg-gray-50 overflow-hidden shrink-0 border border-gray-100 flex items-center justify-center p-1.5">
                <ProductImage
                  src={item.img_url || item.product_img_url || item.Product?.img_url || ''}
                  alt={item.product_name || 'Produk'}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-gray-900 truncate">
                  {item.product_name || item.Product?.name || 'Streetwear Item'}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  {item.size && (
                    <span className="text-[11px] font-label font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      Size {item.size}
                    </span>
                  )}
                  <span className="text-[11px] text-gray-500 font-label">
                    {item.quantity} x {formatRupiah(item.price || item.price_at_purchase || 0)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {items.length > 3 && (
            <p className="text-xs text-gray-400 italic pl-1">
              +{items.length - 3} produk lainnya...
            </p>
          )}
        </div>
      )}

      {/* Footer / Action Buttons */}
      <div
        className={`flex flex-wrap items-center justify-between pt-3 gap-3 ${
          items.length > 0 ? 'border-t border-gray-100' : ''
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
            onClick={() => onViewDetail(order.id)}
            icon={Eye}
          >
            Detail
          </Button>

          {status === 'SHIPPED' && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => onCompleteOrder(order.id)}
              icon={CheckCircle2}
            >
              Pesanan Diterima
            </Button>
          )}

          {(status === 'COMPLETED' || status === 'DELIVERED') && onReviewOrder && (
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

          {status === 'PENDING' && onCancel && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-rose-600 border-rose-200 hover:bg-rose-50"
              onClick={() => onCancel(order.id)}
            >
              Batalkan
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCardItem;
