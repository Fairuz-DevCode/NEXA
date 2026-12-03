import { useState, useCallback } from 'react';
import { adminGetAuditLogs, adminExportAuditLogsCsv } from '../services/adminApi';
import { AuditLogEntry } from '../../../types';

export const useAuditLogs = (initialLimit = 5) => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditPage, setAuditPage] = useState(1);
  const [auditLimit] = useState(initialLimit);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [downloadingAuditLogs, setDownloadingAuditLogs] = useState(false);

  const syncAuditLogs = useCallback(
    (logs: AuditLogEntry[]) => {
      if (logs && logs.length > 0) {
        setAuditLogs(logs.slice(0, auditLimit));
        setAuditTotal(logs.length);
        setAuditTotalPages(Math.max(1, Math.ceil(logs.length / auditLimit)));
      }
    },
    [auditLimit]
  );

  const handleAuditPageChange = async (newPage: number) => {
    setAuditPage(newPage);
    try {
      const res = await adminGetAuditLogs({ page: newPage, limit: auditLimit });
      setAuditLogs(res.logs);
      setAuditTotal(res.total);
      setAuditTotalPages(res.totalPages);
    } catch (err) {
      console.error('Failed to paginate audit logs:', err);
    }
  };

  const handleDownloadAuditLogs = async () => {
    try {
      setDownloadingAuditLogs(true);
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
      setDownloadingAuditLogs(false);
    }
  };

  return {
    auditLogs,
    auditPage,
    auditLimit,
    auditTotal,
    auditTotalPages,
    downloadingAuditLogs,
    syncAuditLogs,
    handleAuditPageChange,
    handleDownloadAuditLogs,
  };
};
