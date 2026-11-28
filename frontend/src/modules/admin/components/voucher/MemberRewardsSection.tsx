import React from 'react';
import { Sparkles, Users, Mail, Phone, MapPin, Calendar, Gift } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { Button } from '../../../../shared';
import LoadingSpinner from '../../../../shared/components/LoadingSpinner';
import { AdminPagination } from '../AdminPagination';
import { CustomerItem } from '../../../../types';
import { REWARD_TABLE_COLUMNS, REWARD_AMOUNT_PRESETS } from '../../constants';

interface RewardCustomerRowProps {
  customer: CustomerItem;
  rowNumber: number;
  onOpenRewardModal: (c: CustomerItem) => void;
}

const RewardCustomerRow: React.FC<RewardCustomerRowProps> = ({
  customer,
  rowNumber,
  onOpenRewardModal,
}) => {
  const initials = (customer.name || 'User')
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const joinDate = customer.created_at
    ? new Date(customer.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '-';

  const isTopCustomer = customer.total_spent > 1000000 || customer.total_orders >= 3;

  return (
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
        {rowNumber}
      </td>
      <td className="py-3.5 px-4 min-w-[200px] border-l border-gray-100">
        <div className="flex items-center gap-3">
          {customer.avatar_url ? (
            <img
              src={customer.avatar_url}
              alt={customer.name}
              className="w-9 h-9 rounded-full object-cover border border-gray-200"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-gray-900 leading-snug">{customer.name}</h4>
              {isTopCustomer && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
                  Top Buyer
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
              <Mail className="w-3 h-3 text-gray-400" />
              {customer.email}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4 min-w-[180px] border-l border-gray-100">
        <div className="space-y-0.5">
          <p className="font-medium text-gray-800 flex items-center gap-1">
            <Phone className="w-3 h-3 text-gray-400" />
            {customer.phone || '-'}
          </p>
          <p className="text-[11px] text-gray-400 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
            <span className="truncate max-w-[200px]" title={customer.street_address}>
              {customer.city !== '-' ? `${customer.city}, ${customer.province}` : 'Belum atur alamat'}
            </span>
          </p>
        </div>
      </td>
      <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100">
        <span className="font-extrabold text-xs text-gray-900">
          {customer.total_orders} Pesanan
        </span>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap border-l border-gray-100 font-black text-gray-900">
        Rp {customer.total_spent.toLocaleString('id-ID')}
      </td>
      <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100">
        <span className="font-bold text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
          Aktif
        </span>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-gray-400 font-medium border-l border-gray-100">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-gray-400" />
          <span>{joinDate}</span>
        </div>
      </td>
      <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100 bg-blue-50/20">
        <Button
          type="button"
          variant="blue"
          size="sm"
          icon={Gift}
          onClick={() => onOpenRewardModal(customer)}
          className="rounded-xl text-xs py-1.5 px-3 font-bold shadow-sm shadow-blue-500/20"
        >
          Beri Voucher
        </Button>
      </td>
    </tr>
  );
};

interface VoucherRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCustomer: CustomerItem | null;
  rewardCode: string;
  setRewardCode: (code: string) => void;
  rewardDesc: string;
  setRewardDesc: (desc: string) => void;
  rewardDiscountAmount: number;
  setRewardDiscountAmount: (amount: number) => void;
  rewardMinPurchase: number;
  setRewardMinPurchase: (min: number) => void;
  rewardPeriod: string;
  setRewardPeriod: (period: string) => void;
  submittingReward: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

const VoucherRewardModal: React.FC<VoucherRewardModalProps> = ({
  isOpen,
  onClose,
  selectedCustomer,
  rewardCode,
  setRewardCode,
  rewardDesc,
  setRewardDesc,
  rewardDiscountAmount,
  setRewardDiscountAmount,
  rewardMinPurchase,
  setRewardMinPurchase,
  rewardPeriod,
  setRewardPeriod,
  submittingReward,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Beri Voucher Hadiah (VIP Reward)"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {selectedCustomer && (
          <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
                {selectedCustomer.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-gray-900">{selectedCustomer.name}</h4>
                <p className="text-gray-500 text-[11px]">{selectedCustomer.email}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-gray-400 block font-label">Total Belanja:</span>
              <span className="font-black text-blue-700">Rp {selectedCustomer.total_spent.toLocaleString('id-ID')}</span>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">
            Kode Voucher Eksklusif
          </label>
          <input
            type="text"
            required
            value={rewardCode}
            onChange={(e) => setRewardCode(e.target.value.toUpperCase())}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-mono font-bold uppercase focus:ring-1 focus:ring-black outline-none"
          />
          <p className="text-[10px] text-gray-400 mt-0.5">
            Kode ini privat dan hanya berlaku untuk akun pelanggan terpilih di atas.
          </p>
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">
            Deskripsi Voucher
          </label>
          <input
            type="text"
            required
            value={rewardDesc}
            onChange={(e) => setRewardDesc(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-label font-bold text-gray-700">
              Nominal Potongan (Rp)
            </label>
            <span className="text-[11px] font-bold text-blue-600 font-mono">
              Rp {Number(rewardDiscountAmount || 0).toLocaleString('id-ID')}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-2">
            {REWARD_AMOUNT_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setRewardDiscountAmount(amt)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  rewardDiscountAmount === amt
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {amt >= 1000000 ? `${amt / 1000000}jt` : `${amt / 1000}rb`}
              </button>
            ))}
          </div>

          <input
            type="number"
            min="1000"
            step="1000"
            required
            value={rewardDiscountAmount}
            onChange={(e) => setRewardDiscountAmount(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Minimal Belanja (Rp)
            </label>
            <input
              type="number"
              min="0"
              step="1000"
              value={rewardMinPurchase}
              onChange={(e) => setRewardMinPurchase(Number(e.target.value))}
              placeholder="0 = Tanpa Syarat"
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
            <p className="text-[10px] text-gray-400 mt-0.5">Isi 0 untuk tanpa syarat belanja.</p>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Masa Berlaku
            </label>
            <select
              value={rewardPeriod}
              onChange={(e) => setRewardPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
            >
              <option value="7 Hari">7 Hari (Spesial Event)</option>
              <option value="14 Hari">14 Hari</option>
              <option value="30 Hari">30 Hari (1 Bulan)</option>
              <option value="Always On">Permanen (Always On)</option>
            </select>
          </div>
        </div>

        <Button
          type="submit"
          variant="blue"
          size="lg"
          fullWidth
          isLoading={submittingReward}
          loadingText="Mengirimkan Voucher..."
          icon={Gift}
          className="mt-3 font-bold"
        >
          Kirimkan Voucher ke {selectedCustomer ? selectedCustomer.name.split(' ')[0] : 'Pelanggan'}
        </Button>
      </form>
    </Modal>
  );
};

interface MemberRewardsSectionProps {
  customers: CustomerItem[];
  custLoading: boolean;
  custPage: number;
  custLimit: number;
  custTotal: number;
  custTotalPages: number;
  onPageChange: (page: number) => void;
  rewardModalOpen: boolean;
  onCloseRewardModal: () => void;
  selectedCustomer: CustomerItem | null;
  rewardCode: string;
  setRewardCode: (code: string) => void;
  rewardDesc: string;
  setRewardDesc: (desc: string) => void;
  rewardDiscountAmount: number;
  setRewardDiscountAmount: (amount: number) => void;
  rewardMinPurchase: number;
  setRewardMinPurchase: (min: number) => void;
  rewardPeriod: string;
  setRewardPeriod: (period: string) => void;
  submittingReward: boolean;
  onOpenRewardModal: (c: CustomerItem) => void;
  onSubmitReward: (e: React.FormEvent) => void;
}

export const MemberRewardsSection: React.FC<MemberRewardsSectionProps> = ({
  customers,
  custLoading,
  custPage,
  custLimit,
  custTotal,
  custTotalPages,
  onPageChange,
  rewardModalOpen,
  onCloseRewardModal,
  selectedCustomer,
  rewardCode,
  setRewardCode,
  rewardDesc,
  setRewardDesc,
  rewardDiscountAmount,
  setRewardDiscountAmount,
  rewardMinPurchase,
  setRewardMinPurchase,
  rewardPeriod,
  setRewardPeriod,
  submittingReward,
  onOpenRewardModal,
  onSubmitReward,
}) => {
  return (
    <div>
      <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-purple-900 text-xs mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            <strong>Apresiasi Pelanggan Loyal:</strong> Berikan voucher khusus potongan nominal tetap (tanpa syarat belanja) langsung ke akun pembeli teratas (*top spenders*).
          </span>
        </div>
        <span className="font-bold text-[11px] text-purple-700 font-mono">
          Total {custTotal} Pelanggan
        </span>
      </div>

      {custLoading ? (
        <LoadingSpinner text="Memuat data pelanggan untuk reward..." />
      ) : customers.length === 0 ? (
        <div className="py-12 text-center text-gray-400">
          <Users className="w-12 h-12 mx-auto text-gray-300 mb-2" />
          <p className="font-bold text-sm text-gray-700">Tidak ada pelanggan ditemukan</p>
          <p className="text-xs text-gray-400">Coba ubah kata kunci pencarian Anda.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs font-body border-collapse">
            <thead>
              <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
                {REWARD_TABLE_COLUMNS.map((col, idx) => (
                  <th
                    key={idx}
                    className={`py-3.5 px-4 whitespace-nowrap ${
                      col.align === 'center' ? 'text-center' : 'text-left'
                    } ${col.className || ''}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {customers.map((c, idx) => (
                <RewardCustomerRow
                  key={c.id}
                  customer={c}
                  rowNumber={(custPage - 1) * custLimit + idx + 1}
                  onOpenRewardModal={onOpenRewardModal}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminPagination
        currentPage={custPage}
        totalPages={custTotalPages}
        totalItems={custTotal}
        itemsPerPage={custLimit}
        onPageChange={onPageChange}
        label="pelanggan"
      />

      <VoucherRewardModal
        isOpen={rewardModalOpen}
        onClose={onCloseRewardModal}
        selectedCustomer={selectedCustomer}
        rewardCode={rewardCode}
        setRewardCode={setRewardCode}
        rewardDesc={rewardDesc}
        setRewardDesc={setRewardDesc}
        rewardDiscountAmount={rewardDiscountAmount}
        setRewardDiscountAmount={setRewardDiscountAmount}
        rewardMinPurchase={rewardMinPurchase}
        setRewardMinPurchase={setRewardMinPurchase}
        rewardPeriod={rewardPeriod}
        setRewardPeriod={setRewardPeriod}
        submittingReward={submittingReward}
        onSubmit={onSubmitReward}
      />
    </div>
  );
};
