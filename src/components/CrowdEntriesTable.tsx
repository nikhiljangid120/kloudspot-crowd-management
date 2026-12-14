import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EntryExitRecord } from '../types';

interface CrowdEntriesTableProps {
  records: EntryExitRecord[];
  pageNumber: number;
  totalPages: number;
  totalRecords: number;
  loading: boolean;
  onPageChange: (nextPage: number) => void;
}

export function CrowdEntriesTable({
  records,
  pageNumber,
  totalPages,
  totalRecords,
  loading,
  onPageChange,
}: CrowdEntriesTableProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Crowd Entry &amp; Exit Logs</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {totalRecords} total visitor session records
          </p>
        </div>
        {loading && (
          <span className="text-xs text-teal-400 animate-pulse">Refreshing...</span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/70 text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Visitor Name</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Entry Time</th>
              <th className="px-4 py-3">Exit Time</th>
              <th className="px-4 py-3 text-right">Dwell Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-slate-200">
            {records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No visitor records found for this time window.
                </td>
              </tr>
            ) : (
              records.map((row) => (
                <tr key={`${row.personId}-${row.entryUtc}`} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-medium text-white">
                    {row.personName || row.personId}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {row.gender ?? 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-slate-200">{row.zoneName}</span>
                    <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 uppercase">
                      {row.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">{row.entryLocal}</td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    {row.exitLocal ? (
                      row.exitLocal
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px]">
                        Inside Venue
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {row.dwellMinutes !== null ? `${row.dwellMinutes} min` : 'Active'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span>
          Page {pageNumber} of {Math.max(1, totalPages)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => onPageChange(pageNumber - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-40 text-slate-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            type="button"
            disabled={pageNumber >= totalPages}
            onClick={() => onPageChange(pageNumber + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 disabled:opacity-40 text-slate-200"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
