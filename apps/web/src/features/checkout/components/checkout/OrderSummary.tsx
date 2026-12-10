import React from 'react';
import { ArrowRight, Ticket, Truck, Coins, Sparkles, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { Price, ProductImage } from '@/components/shared';
import {
  OrderSummaryProps,
  OrderSummaryItemListProps,
  OrderSummaryPromoBannerProps,
  OrderSummaryPromoSlotsProps,
  OrderSummaryBreakdownProps,
} from '@/types';

const OrderSummaryItemsList: React.FC<OrderSummaryItemListProps> = ({ items }) => (
  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
    {items.map((item) => {
      const productObj = item.Product || item.product;
      const productImg =
        item.product_img_url ||
        productObj?.img_url ||
        productObj?.image_url ||
        productObj?.image ||
        item;
      const productName =
        item.product_name ||
        productObj?.name ||
        'Produk';
      const unitPrice = Number(
        item.price ||
        item.price_at_addition ||
        productObj?.price ||
        0
      );

      return (
        <div key={item.id} className="flex items-center gap-3 text-xs">
          <div className="w-12 h-12 rounded-lg bg-[#F1F3F6] dark:bg-[#ECEFF3] border border-gray-200/70 dark:border-slate-700/30 overflow-hidden shrink-0 flex items-center justify-center">
            <ProductImage
              src={productImg}
              alt={productName}
              className="w-full h-full object-contain p-1 mix-blend-multiply"
            />
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900 line-clamp-1">
              {productName}
            </p>
            <p className="text-gray-500">
              Qty: {item.quantity}
              {item.size ? ` • Size: ${item.size}` : ''}
            </p>
          </div>
          <Price
            amount={unitPrice * item.quantity}
            size="xs"
            className="font-bold text-gray-900"
          />
        </div>
      );
    })}
  </div>
);

const OrderSummaryAutoBanner: React.FC<OrderSummaryPromoBannerProps> = ({ totalDiscount }) => (
  <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/70 text-emerald-900 text-xs">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
        <Sparkles size={13} className="text-emerald-600" />
      </div>
      <span className="font-semibold text-[11px] leading-tight truncate">
        Kombinasi promo terbaik diterapkan
      </span>
    </div>
    <span className="text-[11px] font-black font-headline text-emerald-700 shrink-0 ml-2">
      Hemat Rp {totalDiscount.toLocaleString('id-ID')}
    </span>
  </div>
);

const OrderSummaryPromoSlots: React.FC<OrderSummaryPromoSlotsProps> = ({
  productVoucherCode,
  shippingVoucherCode,
  usePoints,
  loyaltyPoints = 0,
  promoBreakdown,
  onOpenProductVoucherModal,
  onOpenShippingVoucherModal,
  onTogglePoints,
  onRemoveProductVoucher,
  onRemoveShippingVoucher,
}) => (
  <div className="border-t border-gray-100 pt-3.5 space-y-2.5">
    <span className="text-[11px] font-extrabold font-headline uppercase tracking-wider text-gray-400 block">
      Promo & Poin Member
    </span>

    <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-800/40 divide-y divide-gray-100/90 dark:divide-slate-800 overflow-hidden shadow-xs">
      {productVoucherCode ? (
        <div className="p-3 hover:bg-gray-100/70 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Ticket size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-xs text-gray-900 dark:text-slate-100 truncate">
                  {productVoucherCode}
                </span>
                <span className="text-[10px] font-bold bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-1.5 py-0.5 rounded leading-none">
                  Aktif
                </span>
              </div>
              {promoBreakdown?.productVoucher?.discountAmount ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5 font-label">
                  -Rp {promoBreakdown.productVoucher.discountAmount.toLocaleString('id-ID')}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenProductVoucherModal}
              className="px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:bg-gray-200/70 dark:hover:bg-slate-700/70 rounded-lg transition-colors cursor-pointer"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={onRemoveProductVoucher}
              title="Hapus voucher"
              className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenProductVoucherModal}
          className="w-full p-3 hover:bg-gray-100/70 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center shrink-0 transition-colors">
              <Ticket size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800 leading-tight">Voucher Belanja</p>
              <p className="text-[10px] text-gray-400 font-label mt-0.5">Gunakan promo potongan harga</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600 shrink-0 font-label">
            <span>Pilih</span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>
      )}

      {shippingVoucherCode ? (
        <div className="p-3 hover:bg-gray-100/70 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Truck size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-xs text-gray-900 dark:text-slate-100 truncate">
                  {shippingVoucherCode}
                </span>
                <span className="text-[10px] font-bold bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 px-1.5 py-0.5 rounded leading-none">
                  Aktif
                </span>
              </div>
              {promoBreakdown?.shippingVoucher?.discountAmount ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5 font-label">
                  -Rp {promoBreakdown.shippingVoucher.discountAmount.toLocaleString('id-ID')}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenShippingVoucherModal}
              className="px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:bg-gray-200/70 dark:hover:bg-slate-700/70 rounded-lg transition-colors cursor-pointer"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={onRemoveShippingVoucher}
              title="Hapus voucher ongkir"
              className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenShippingVoucherModal}
          className="w-full p-3 hover:bg-gray-100/70 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center shrink-0 transition-colors">
              <Truck size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800 leading-tight">Voucher Gratis Ongkir</p>
              <p className="text-[10px] text-gray-400 font-label mt-0.5">Potongan biaya pengiriman</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600 shrink-0 font-label">
            <span>Pilih</span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>
      )}

      <div
        onClick={() => {
          if (loyaltyPoints > 0) onTogglePoints?.(!usePoints);
        }}
        className={`p-3 transition-colors flex items-center justify-between gap-3 ${
          loyaltyPoints > 0 ? 'cursor-pointer hover:bg-gray-100/60 dark:hover:bg-slate-800/80' : 'opacity-60 cursor-not-allowed'
        } ${usePoints ? 'bg-amber-50/30 dark:bg-amber-950/25' : ''}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              usePoints ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Coins size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-gray-900 leading-tight">Poin Member</p>
              <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/60 dark:border-amber-800/50">
                {loyaltyPoints.toLocaleString('id-ID')} Pts
              </span>
            </div>
            <p className="text-[10px] text-gray-500 font-label mt-0.5">
              {usePoints && (promoBreakdown?.pointsDiscount ?? 0) > 0 ? (
                <span className="text-emerald-600 font-bold">
                  Hemat Rp {promoBreakdown!.pointsDiscount.toLocaleString('id-ID')} ({promoBreakdown!.pointsUsed} Poin)
                </span>
              ) : loyaltyPoints > 0 ? (
                'Tukarkan poin (1 Pts = Rp 100)'
              ) : (
                'Belum ada poin reward'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={Boolean(usePoints)}
          disabled={loyaltyPoints <= 0}
          onClick={(e) => {
            e.stopPropagation();
            onTogglePoints?.(!usePoints);
          }}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            usePoints ? 'bg-blue-600' : 'bg-gray-300'
          } ${loyaltyPoints <= 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              usePoints ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  </div>
);

const OrderSummaryBreakdown: React.FC<OrderSummaryBreakdownProps> = ({
  totalHargaProduk,
  shippingCost,
  totalGrand,
  promoBreakdown,
}) => (
  <div className="border-t border-gray-100 pt-3 space-y-2 text-xs font-body">
    <div className="flex justify-between text-gray-600">
      <span>Subtotal Produk</span>
      <Price amount={totalHargaProduk} size="xs" className="font-semibold text-gray-900" />
    </div>
    <div className="flex justify-between text-gray-600">
      <span>Biaya Pengiriman</span>
      <Price amount={shippingCost} size="xs" className="font-semibold text-gray-900" />
    </div>

    {promoBreakdown?.productVoucher?.discountAmount ? (
      <div className="flex justify-between text-emerald-600 font-medium">
        <span>Diskon Voucher ({promoBreakdown.productVoucher.code})</span>
        <span>-Rp {promoBreakdown.productVoucher.discountAmount.toLocaleString('id-ID')}</span>
      </div>
    ) : null}

    {promoBreakdown?.shippingVoucher?.discountAmount ? (
      <div className="flex justify-between text-emerald-600 font-medium">
        <span>Diskon Ongkir ({promoBreakdown.shippingVoucher.code})</span>
        <span>-Rp {promoBreakdown.shippingVoucher.discountAmount.toLocaleString('id-ID')}</span>
      </div>
    ) : null}

    {promoBreakdown?.pointsDiscount ? (
      <div className="flex justify-between text-emerald-600 font-medium">
        <span>Potongan Poin Member</span>
        <span>-Rp {promoBreakdown.pointsDiscount.toLocaleString('id-ID')}</span>
      </div>
    ) : null}

    <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm font-bold">
      <span className="text-gray-900">Total Tagihan</span>
      <Price amount={totalGrand} size="lg" variant="highlight" />
    </div>
  </div>
);

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  items,
  totalHargaProduk,
  shippingCost,
  totalGrand,
  submittingOrder,
  onPlaceOrder,
  productVoucherCode,
  shippingVoucherCode,
  usePoints,
  loyaltyPoints = 0,
  promoBreakdown,
  onOpenProductVoucherModal,
  onOpenShippingVoucherModal,
  onTogglePoints,
  onRemoveProductVoucher,
  onRemoveShippingVoucher,
  isAutoApplied,
}) => {
  const hasTotalDiscount = Boolean(promoBreakdown && promoBreakdown.totalDiscount > 0);

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-fit space-y-4">
      <h2 className="text-base font-extrabold font-headline text-gray-900 border-b border-gray-100 pb-3">
        Ringkasan Pesanan
      </h2>

      <OrderSummaryItemsList items={items} />

      {isAutoApplied && hasTotalDiscount && (
        <OrderSummaryAutoBanner totalDiscount={promoBreakdown!.totalDiscount} />
      )}

      <OrderSummaryPromoSlots
        productVoucherCode={productVoucherCode}
        shippingVoucherCode={shippingVoucherCode}
        usePoints={usePoints}
        loyaltyPoints={loyaltyPoints}
        promoBreakdown={promoBreakdown}
        onOpenProductVoucherModal={onOpenProductVoucherModal}
        onOpenShippingVoucherModal={onOpenShippingVoucherModal}
        onTogglePoints={onTogglePoints}
        onRemoveProductVoucher={onRemoveProductVoucher}
        onRemoveShippingVoucher={onRemoveShippingVoucher}
      />

      <OrderSummaryBreakdown
        totalHargaProduk={totalHargaProduk}
        shippingCost={shippingCost}
        totalGrand={totalGrand}
        promoBreakdown={promoBreakdown}
      />

      <Button
        variant="blue"
        size="lg"
        fullWidth
        disabled={submittingOrder}
        isLoading={submittingOrder}
        loadingText="Memproses Pesanan..."
        onClick={onPlaceOrder}
        iconRight={ArrowRight}
      >
        Buat Pesanan Sekarang
      </Button>
    </div>
  );
};

export default OrderSummary;
