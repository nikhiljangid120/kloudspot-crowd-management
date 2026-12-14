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
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950">
            Crowd Entry &amp; Exit Logs
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            {totalRecords} total visitor session records
          </p>
        </div>
        {loading && (
          <span className="text-xs font-mono text-teal-700 animate-pulse">
            Refreshing...
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-[11px] font-mono uppercase text-zinc-500 border-b border-zinc-200">
            <tr>
              <th className="px-4 py-3">Visitor</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Entry Time</th>
              <th className="px-4 py-3">Exit Time</th>
              <th className="px-4 py-3 text-right">Dwell</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-zinc-800">
            {records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-zinc-400">
                  No visitor records found for this time window.
                </td>
              </tr>
            ) : (
              records.map((row) => (
                <tr
                  key={`${row.personId}-${row.entryUtc}`}
                  className="hover:bg-zinc-50/80"
                >
                  <td className="px-4 py-3 font-medium text-zinc-950">
                    {row.personName || row.personId}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 text-xs">
                    {row.gender ?? 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="text-zinc-800 font-medium">
                      {row.zoneName}
                    </span>
                    <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 uppercase">
                      {row.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {row.entryLocal}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {row.exitLocal ? (
                      row.exitLocal
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                        Inside
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-zinc-700">
                    {row.dwellMinutes !== null ? `${row.dwellMinutes} min` : 'Active'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
        <span>
          Page {pageNumber} of {Math.max(1, totalPages)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => onPageChange(pageNumber - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40 text-zinc-700"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            type="button"
            disabled={pageNumber >= totalPages}
            onClick={() => onPageChange(pageNumber + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40 text-zinc-700"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
