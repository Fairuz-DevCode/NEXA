import React from 'react';
import { Lock, Layers } from 'lucide-react';
import { AUDIT_LOGS } from '../constants';

export const DashboardAuditLogs: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6">
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-extrabold font-headline text-gray-900">
                Kredensial Super Admin
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase font-label bg-emerald-100 text-emerald-800">
              ROOT LEVEL
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  FA
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900">Faris Al-Kautsar</h4>
                  <p className="text-[10px] text-gray-400 font-mono">auth.ops@streetwear.id</p>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-gray-200 rounded-md text-[9px] font-bold text-gray-700">
                Tier 1 Owner
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-label">
          <span>Status Verifikasi: <strong className="text-emerald-600">98.4%</strong></span>
          <span>v2.4.1</span>
        </div>
      </div>

      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-extrabold font-headline text-gray-900">
              Audit Log Akses & Keamanan Vault
            </h3>
          </div>
          <span className="text-xs text-emerald-600 font-bold font-label cursor-pointer hover:underline">Unduh Log System</span>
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
              {AUDIT_LOGS.map((log, idx) => (
                <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-2.5 px-3 text-gray-400">{log.time}</td>
                  <td className="py-2.5 px-3 font-bold text-gray-900">{log.actor}</td>
                  <td className="py-2.5 px-3 text-gray-700">{log.action}</td>
                  <td className="py-2.5 px-3 text-gray-500">{log.target}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] ${log.statusColor}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
