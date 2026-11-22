import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  QrCode,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  Store,
  Wallet,
  Landmark,
  BadgeCheck,
} from 'lucide-react';

interface PaymentMethodProps {
  paymentType: string;
  setPaymentType: (type: string) => void;
}

interface PaymentOption {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  desc: string;
  tags?: string[];
}

interface PaymentCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  badge?: string;
  options: PaymentOption[];
}

export const PaymentMethod: React.FC<PaymentMethodProps> = ({ paymentType, setPaymentType }) => {
  const categories: PaymentCategory[] = [
    {
      id: 'virtual_account',
      title: 'Virtual Account (Verifikasi Otomatis 24 Jam)',
      subtitle: 'BCA, Mandiri, BNI, BRI, Permata, CIMB',
      icon: Building2,
      badge: 'Rekomendasi',
      options: [
        {
          id: 'bca_va',
          name: 'BCA Virtual Account',
          badge: 'BCA',
          badgeColor: 'bg-blue-600 text-white',
          desc: 'Bayar via m-BCA, KlikBCA, atau ATM BCA',
        },
        {
          id: 'mandiri_bill',
          name: 'Mandiri Bill Payment',
          badge: 'MANDIRI',
          badgeColor: 'bg-amber-600 text-white',
          desc: 'Bayar via Livin by Mandiri atau ATM Mandiri',
        },
        {
          id: 'bni_va',
          name: 'BNI Virtual Account',
          badge: 'BNI',
          badgeColor: 'bg-teal-600 text-white',
          desc: 'Bayar via BNI Mobile Banking atau ATM BNI',
        },
        {
          id: 'bri_va',
          name: 'BRI Virtual Account (BRIVA)',
          badge: 'BRI',
          badgeColor: 'bg-sky-700 text-white',
          desc: 'Bayar via BRImo atau ATM BRI',
        },
        {
          id: 'permata_va',
          name: 'Permata Virtual Account',
          badge: 'PERMATA',
          badgeColor: 'bg-emerald-600 text-white',
          desc: 'Bayar via PermataMobile X atau ATM Permata',
        },
        {
          id: 'cimb_va',
          name: 'CIMB Niaga Virtual Account',
          badge: 'CIMB',
          badgeColor: 'bg-red-700 text-white',
          desc: 'Bayar via OCTO Mobile atau ATM CIMB',
        },
      ],
    },
    {
      id: 'bank_transfer',
      title: 'Transfer Bank Manual (Konfirmasi 1x24 Jam)',
      subtitle: 'Transfer langsung ke rekening resmi PT NEXA Streetwear',
      icon: Landmark,
      options: [
        {
          id: 'manual_bca',
          name: 'Transfer Bank BCA',
          badge: 'BCA',
          badgeColor: 'bg-blue-600 text-white',
          desc: 'No. Rek: 873-0129-441 a/n PT NEXA Streetwear',
        },
        {
          id: 'manual_mandiri',
          name: 'Transfer Bank Mandiri',
          badge: 'MANDIRI',
          badgeColor: 'bg-amber-600 text-white',
          desc: 'No. Rek: 142-00-9821-332 a/n PT NEXA Streetwear',
        },
        {
          id: 'manual_bni',
          name: 'Transfer Bank BNI',
          badge: 'BNI',
          badgeColor: 'bg-teal-600 text-white',
          desc: 'No. Rek: 092-118-2930 a/n PT NEXA Streetwear',
        },
        {
          id: 'manual_bri',
          name: 'Transfer Bank BRI',
          badge: 'BRI',
          badgeColor: 'bg-sky-700 text-white',
          desc: 'No. Rek: 0341-01-00281-509 a/n PT NEXA Streetwear',
        },
      ],
    },
    {
      id: 'qris_ewallet',
      title: 'QRIS & Dompet Digital (E-Wallet)',
      subtitle: 'GoPay, ShopeePay, Dana, OVO, LinkAja, M-Banking',
      icon: QrCode,
      badge: 'Instan Bebas Admin',
      options: [
        {
          id: 'qris',
          name: 'QRIS (Semua E-Wallet & M-Banking)',
          badge: 'QRIS',
          badgeColor: 'bg-purple-600 text-white',
          desc: 'Scan kode QR langsung dari aplikasi e-wallet atau mobile banking favoritmu.',
          tags: ['GoPay', 'ShopeePay', 'Dana', 'OVO', 'BCA Mobile', 'Livin', 'BRImo'],
        },
        {
          id: 'gopay',
          name: 'GoPay / GoPay Coins',
          badge: 'GOPAY',
          badgeColor: 'bg-sky-500 text-white',
          desc: 'Bayar instan via aplikasi GoPay atau aplikasi Tokopedia/Gojek.',
        },
        {
          id: 'shopeepay',
          name: 'ShopeePay / SPayLater',
          badge: 'SHOPEE',
          badgeColor: 'bg-orange-500 text-white',
          desc: 'Bayar praktis melalui aplikasi Shopee dengan saldo atau SPayLater.',
        },
      ],
    },
    {
      id: 'credit_card',
      title: 'Kartu Kredit / Debit Online',
      subtitle: 'Visa, Mastercard, JCB, American Express',
      icon: CreditCard,
      options: [
        {
          id: 'midtrans_snap',
          name: 'Kartu Kredit / Debit Online',
          badge: 'CARD',
          badgeColor: 'bg-amber-600 text-white',
          desc: 'Mendukung kartu debit/kredit dengan proteksi enkripsi 3D Secure OTP.',
          tags: ['Visa', 'Mastercard', 'JCB', 'Amex'],
        },
      ],
    },
    {
      id: 'convenience_store',
      title: 'Gerai Retail / Minimarket',
      subtitle: 'Indomaret, Alfamart, Alfamidi, Dan+Dan',
      icon: Store,
      options: [
        {
          id: 'indomaret',
          name: 'Indomaret / Ceriamart',
          badge: 'INDOMARET',
          badgeColor: 'bg-blue-700 text-amber-300 font-black',
          desc: 'Tunjukkan kode bayar ke kasir gerai Indomaret terdekat.',
        },
        {
          id: 'alfamart',
          name: 'Alfamart / Alfamidi / Dan+Dan',
          badge: 'ALFAMART',
          badgeColor: 'bg-rose-600 text-amber-300 font-black',
          desc: 'Tunjukkan kode bayar ke kasir gerai Alfamart terdekat.',
        },
      ],
    },
  ];

  // Helper: find which category contains paymentType
  const findCategoryByPayment = (type: string) => {
    for (const cat of categories) {
      if (cat.options.some((opt) => opt.id === type)) {
        return cat.id;
      }
    }
    return 'virtual_account';
  };

  // State: Set of open categories (FAQ Accordion style)
  const [openCategories, setOpenCategories] = useState<string[]>([findCategoryByPayment(paymentType)]);

  // If external paymentType changes, ensure its category is expanded
  useEffect(() => {
    const parentCat = findCategoryByPayment(paymentType);
    setOpenCategories((prev) => (prev.includes(parentCat) ? prev : [...prev, parentCat]));
  }, [paymentType]);

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
      {/* Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2.5">
          <CreditCard className="w-5 h-5 text-gray-900 shrink-0" />
          <div>
            <h2 className="text-base font-extrabold font-headline text-gray-900">
              Opsi Pembayaran
            </h2>
            <p className="text-[11px] text-gray-400 font-body">
              Pilih metode transfer, QRIS, atau kartu sesuai kenyamanan Anda
            </p>
          </div>
        </div>
      </div>

      {/* Accordion List with Clean Dividing Lines (Garis Sekat) */}
      <div className="divide-y divide-gray-150">
        {categories.map((cat) => {
          const isOpen = openCategories.includes(cat.id);
          const selectedOption = cat.options.find((opt) => opt.id === paymentType);
          const hasSelectedChild = Boolean(selectedOption);
          const Icon = cat.icon;

          return (
            <div key={cat.id} className="py-3 first:pt-0 last:pb-0">
              {/* Accordion FAQ Header Button */}
              <button
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className="w-full py-2.5 px-1.5 flex items-center justify-between text-left transition-colors cursor-pointer rounded-xl hover:bg-gray-50/70 group"
              >
                <div className="flex items-center gap-3.5 pr-2">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0 text-gray-900">
                    <Icon size={20} className="text-gray-900" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-bold font-headline text-gray-900 group-hover:text-blue-600 transition-colors">
                        {cat.title}
                      </h3>
                      {cat.badge && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-label bg-gray-100 text-gray-700">
                          {cat.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-400 font-body mt-0.5 line-clamp-1">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 pl-2">
                  {selectedOption && (
                    <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold font-label bg-blue-600 text-white shadow-2xs">
                      <BadgeCheck size={13} />
                      <span className="truncate max-w-[140px]">{selectedOption.name}</span>
                    </span>
                  )}
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                      isOpen ? 'bg-blue-100 text-blue-600 rotate-180' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                    }`}
                  >
                    <ChevronDown size={16} />
                  </div>
                </div>
              </button>

              {/* Accordion Content: Cards inside Category */}
              {isOpen && (
                <div className="pt-2 pb-2 px-1 space-y-2.5 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {cat.options.map((opt) => {
                      const isSelected = paymentType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentType(opt.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex items-center justify-between ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 shadow-2xs'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 pr-2">
                            <div
                              className={`w-11 h-8 rounded-lg flex items-center justify-center font-black text-[11px] font-headline tracking-wider uppercase shrink-0 shadow-2xs ${opt.badgeColor}`}
                            >
                              {opt.badge}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold font-headline text-gray-900">
                                {opt.name}
                              </h4>
                              <p className="text-[11px] text-gray-500 font-body leading-snug">
                                {opt.desc}
                              </p>
                              {opt.tags && opt.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {opt.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 pl-1">
                            {isSelected ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-blue-600" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentMethod;
