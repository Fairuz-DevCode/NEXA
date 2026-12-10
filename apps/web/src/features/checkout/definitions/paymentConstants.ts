import {
  CreditCard,
  QrCode,
  Building2,
  Store,
  Landmark,
} from 'lucide-react';
import { PaymentCategory } from '@/types';
import alfamartLogo from '@/assets/img/payment/alfamart.svg';
import bcaLogo from '@/assets/img/payment/bca.svg';
import bniLogo from '@/assets/img/payment/bni.svg';
import briLogo from '@/assets/img/payment/bri.svg';
import cimbLogo from '@/assets/img/payment/cimb.svg';
import creditCardLogo from '@/assets/img/payment/credit-card.svg';
import gopayLogo from '@/assets/img/payment/gopay.svg';
import indomaretLogo from '@/assets/img/payment/indomaret.svg';
import mandiriLogo from '@/assets/img/payment/mandiri.svg';
import permataLogo from '@/assets/img/payment/permata.svg';
import qrisLogo from '@/assets/img/payment/qris.svg';
import shopeepayLogo from '@/assets/img/payment/shopeepay.svg';

export const DEFAULT_PAYMENT_TYPE = 'bca_va';

export const PAYMENT_CATEGORIES: PaymentCategory[] = [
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
        img_url: bcaLogo,
      },
      {
        id: 'mandiri_bill',
        name: 'Mandiri Bill Payment',
        badge: 'MANDIRI',
        badgeColor: 'bg-amber-600 text-white',
        desc: 'Bayar via Livin by Mandiri atau ATM Mandiri',
        img_url: mandiriLogo,
      },
      {
        id: 'bni_va',
        name: 'BNI Virtual Account',
        badge: 'BNI',
        badgeColor: 'bg-teal-600 text-white',
        desc: 'Bayar via BNI Mobile Banking atau ATM BNI',
        img_url: bniLogo,
      },
      {
        id: 'bri_va',
        name: 'BRI Virtual Account (BRIVA)',
        badge: 'BRI',
        badgeColor: 'bg-sky-700 text-white',
        desc: 'Bayar via BRImo atau ATM BRI',
        img_url: briLogo,
      },
      {
        id: 'permata_va',
        name: 'Permata Virtual Account',
        badge: 'PERMATA',
        badgeColor: 'bg-emerald-600 text-white',
        desc: 'Bayar via PermataMobile X atau ATM Permata',
        img_url: permataLogo,
      },
      {
        id: 'cimb_va',
        name: 'CIMB Niaga Virtual Account',
        badge: 'CIMB',
        badgeColor: 'bg-red-700 text-white',
        desc: 'Bayar via OCTO Mobile atau ATM CIMB',
        img_url: cimbLogo,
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
        img_url: bcaLogo,
      },
      {
        id: 'manual_mandiri',
        name: 'Transfer Bank Mandiri',
        badge: 'MANDIRI',
        badgeColor: 'bg-amber-600 text-white',
        desc: 'No. Rek: 142-00-9821-332 a/n PT NEXA Streetwear',
        img_url: mandiriLogo,
      },
      {
        id: 'manual_bni',
        name: 'Transfer Bank BNI',
        badge: 'BNI',
        badgeColor: 'bg-teal-600 text-white',
        desc: 'No. Rek: 092-118-2930 a/n PT NEXA Streetwear',
        img_url: bniLogo,
      },
      {
        id: 'manual_bri',
        name: 'Transfer Bank BRI',
        badge: 'BRI',
        badgeColor: 'bg-sky-700 text-white',
        desc: 'No. Rek: 0341-01-00281-509 a/n PT NEXA Streetwear',
        img_url: briLogo,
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
        img_url: qrisLogo,
      },
      {
        id: 'gopay',
        name: 'GoPay / GoPay Coins',
        badge: 'GOPAY',
        badgeColor: 'bg-sky-500 text-white',
        desc: 'Bayar instan via aplikasi GoPay atau aplikasi Tokopedia/Gojek.',
        img_url: gopayLogo,
      },
      {
        id: 'shopeepay',
        name: 'ShopeePay / SPayLater',
        badge: 'SHOPEE',
        badgeColor: 'bg-orange-500 text-white',
        desc: 'Bayar praktis melalui aplikasi Shopee dengan saldo atau SPayLater.',
        img_url: shopeepayLogo,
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
        img_url: creditCardLogo,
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
        img_url: indomaretLogo,
      },
      {
        id: 'alfamart',
        name: 'Alfamart / Alfamidi / Dan+Dan',
        badge: 'ALFAMART',
        badgeColor: 'bg-red-600 text-white',
        desc: 'Tunjukkan kode bayar ke kasir gerai Alfamart terdekat.',
        img_url: alfamartLogo,
      },
    ],
  },
];
