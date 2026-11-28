import React from 'react';
import { Users, Mail, Phone, MapPin, Calendar } from 'lucide-react';
import { AdminPagination } from '../AdminPagination';
import { CustomerItem } from '../../../../types';
import { CUSTOMER_TABLE_COLUMNS } from '../../constants';

interface CustomerKpiCardsProps {
  totalRegistered: number;
  activeCount: number;
  totalSpent: number;
}

const CustomerKpiCards: React.FC<CustomerKpiCardsProps> = ({
  totalRegistered,
  activeCount,
  totalSpent,
}) => {
  const cards = [
    {
      title: 'Total Pelanggan Terdaftar',
      value: `${totalRegistered} Akun`,
      bg: 'bg-blue-50/60 border-blue-100',
      titleColor: 'text-blue-600',
      valColor: 'text-blue-950',
    },
    {
      title: 'Pelanggan Aktif Belanja',
      value: `${activeCount} Orang`,
      bg: 'bg-emerald-50/60 border-emerald-100',
      titleColor: 'text-emerald-600',
      valColor: 'text-emerald-950',
    },
    {
      title: 'Total Akumulasi Belanja',
      value: `Rp ${totalSpent.toLocaleString('id-ID')}`,
      bg: 'bg-purple-50/60 border-purple-100',
      titleColor: 'text-purple-600',
      valColor: 'text-purple-950',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
      {cards.map((card, idx) => (
        <div key={idx} className={`p-3.5 border rounded-2xl ${card.bg}`}>
          <span className={`text-[11px] font-bold font-label ${card.titleColor}`}>{card.title}</span>
          <p className={`text-xl font-black font-headline ${card.valColor} mt-0.5`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
};

interface CustomerTableRowProps {
  customer: CustomerItem;
  rowNumber: number;
}

const CustomerTableRow: React.FC<CustomerTableRowProps> = ({
  customer,
  rowNumber,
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
            <h4 className="font-bold text-gray-900 leading-snug">{customer.name}</h4>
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
        <span className="font-bold text-xs text-gray-900">
          Aktif
        </span>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-gray-400 font-medium border-l border-gray-100">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-gray-400" />
          <span>{joinDate}</span>
        </div>
      </td>
    </tr>
  );
};

interface CustomerTableProps {
  customers: CustomerItem[];
  custPage: number;
  custLimit: number;
  custTotal: number;
  custTotalPages: number;
  onPageChange: (page: number) => void;
}

export const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  custPage,
  custLimit,
  custTotal,
  custTotalPages,
  onPageChange,
}) => {
  const totalSpentAll = customers.reduce((sum, c) => sum + c.total_spent, 0);
  const activeCount = customers.filter((c) => c.total_orders > 0).length;

  return (
    <div>
      <CustomerKpiCards
        totalRegistered={customers.length}
        activeCount={activeCount}
        totalSpent={totalSpentAll}
      />

      {customers.length === 0 ? (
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
                {CUSTOMER_TABLE_COLUMNS.map((col, idx) => (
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
                <CustomerTableRow
                  key={c.id}
                  customer={c}
                  rowNumber={(custPage - 1) * custLimit + idx + 1}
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
    </div>
  );
};
