import React, { useState, useEffect } from 'react';
import { Lock, Layers, Download } from 'lucide-react';
import { AuditLogEntry, SecuritySummaryData } from '../types';
import { adminExportAuditLogsCsv, adminGetAuditLogs } from '../services/adminApi';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { AdminPagination } from './AdminPagination';

interface DashboardAuditLogsProps {
  securitySummary: SecuritySummaryData;
  auditLogs: AuditLogEntry[];
}

const formatLogTimestamp = (iso: string) => {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const time = d.toTimeString().slice(0, 8);
    return `${day}/${month} ${time}`;
  } catch {
    return iso;
  }
};

const getStatusBadge = (statusCode: number) => {
  if (statusCode >= 200 && statusCode < 300) {
    return { label: `SUCCESS (${statusCode})` };
  }
  if (statusCode === 401 || statusCode === 403) {
    return { label: `BLOCKED (${statusCode})` };
  }
  if (statusCode >= 400) {
    return { label: `ERROR (${statusCode})` };
  }
  return { label: `INFO (${statusCode})` };
};

export const DashboardAuditLogs: React.FC<DashboardAuditLogsProps> = ({
  securitySummary,
  auditLogs: initialLogs,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [logs, setLogs] = useState<AuditLogEntry[]>(initialLogs);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalLogs, setTotalLogs] = useState(initialLogs.length);
  const [totalPages, setTotalPages] = useState(Math.max(1, Math.ceil(initialLogs.length / limit)));

  useEffect(() => {
    if (page === 1 && initialLogs.length > 0) {
      setLogs(initialLogs.slice(0, limit));
      setTotalLogs(initialLogs.length);
      setTotalPages(Math.max(1, Math.ceil(initialLogs.length / limit)));
    }
  }, [initialLogs, limit]);

  const handlePageChange = async (newPage: number) => {
    setPage(newPage);
    try {
      const res = await adminGetAuditLogs({ page: newPage, limit });
      setLogs(res.logs);
      setTotalLogs(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error('Failed to paginate audit logs:', err);
    }
  };

  const handleDownloadLogs = async () => {
    try {
      setDownloading(true);
      const blob = await adminExportAuditLogsCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexa-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Gagal mengunduh audit logs:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6">
      {/* LEFT CARD: Admin Accounts from DB */}
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-extrabold font-headline text-gray-900">
                Kredensial Admin Aktif
              </h3>
            </div>
            <span className="text-[10px] font-extrabold uppercase font-label text-gray-900">
              {securitySummary.admins.length} ADMIN
            </span>
          </div>

          <div className="space-y-3">
            {securitySummary.admins.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400 bg-gray-50 rounded-2xl">
                Tidak ada data admin.
              </div>
            ) : (
              securitySummary.admins.map((admin) => (
                <div
                  key={admin.id}
                  className="p-3 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {admin.avatar_url ? (
                      <img
                        src={getImageUrl(admin.avatar_url)}
                        alt={admin.name}
                        className="w-8 h-8 rounded-xl object-cover shrink-0 border border-gray-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {(admin.name || 'AD').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-gray-900 truncate">{admin.name}</h4>
                      <p className="text-[10px] text-gray-400 font-mono truncate">{admin.email}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[9px] font-bold shrink-0 ${
                      admin.is_two_factor_enabled
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {admin.is_two_factor_enabled ? '2FA Aktif' : 'Admin'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-label">
          <span>
            Request Sukses: <strong className="text-blue-600">{securitySummary.verificationRate}%</strong>
          </span>
          <span>{securitySummary.totalAuditLogs.toLocaleString('id-ID')} Total Log</span>
        </div>
      </div>

      {/* RIGHT CARD: Live Audit Logs from PostgreSQL */}
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-extrabold font-headline text-gray-900">
              Audit Log Akses & Keamanan Vault
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDownloadLogs}
            disabled={downloading}
            className="flex items-center gap-1.5 text-xs text-blue-600 font-bold font-label cursor-pointer hover:underline disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloading ? 'Mengunduh...' : 'Unduh Log System'}</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-100">
          <table className="w-full text-left text-xs font-body border-collapse">
            <thead>
              <tr className="bg-gray-50/80 text-gray-400 font-label font-bold text-[10px] border-b border-gray-100">
                <th className="py-2.5 px-3">TIMESTAMP</th>
                <th className="py-2.5 px-3">AKTOR</th>
                <th className="py-2.5 px-3">AKSI OPERASI</th>
                <th className="py-2.5 px-3">TARGET</th>
                <th className="py-2.5 px-3 text-center">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white font-mono text-[10px]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-400 font-label text-xs">
                    Belum ada aktivitas tercatat di audit_logs.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const badge = getStatusBadge(log.status_code);
                  return (
                    <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap">
                        {formatLogTimestamp(log.created_at)}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-gray-900">{log.actor}</td>
                      <td className="py-2.5 px-3 text-gray-700">{log.action}</td>
                      <td className="py-2.5 px-3 text-gray-500 max-w-[200px] truncate">{log.target}</td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span className="font-bold text-[10px] text-gray-900 font-mono">
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Terindeks Audit Logs */}
        <div className="mt-4">
          <AdminPagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalLogs}
            itemsPerPage={limit}
            onPageChange={handlePageChange}
            label="log"
          />
        </div>
      </div>
    </div>
  );
};
