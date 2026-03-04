"use client";

import type { OverrideRecord } from "@/types";

interface AuditTableProps {
  overrides: OverrideRecord[];
}

export function AuditTable({ overrides }: AuditTableProps) {
  if (overrides.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 border border-gray-700 rounded-lg">
        No override records. Cases where Copilot recommended APPROVE but agent
        rejected will appear here.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-800/80 border-b border-gray-700">
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Ticket ID
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Date
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Customer
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Customer Karma
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Verdict Given
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-300">
              Agent Action
            </th>
            <th className="text-right py-3 px-4 font-semibold text-gray-300">
              Order Value
            </th>
          </tr>
        </thead>
        <tbody>
          {overrides.map((record) => (
            <tr
              key={`${record.ticketId}-${record.date}`}
              className="border-b border-gray-700/50 bg-amber-500/5 hover:bg-amber-500/10"
            >
              <td className="py-3 px-4 font-mono text-white">{record.ticketId}</td>
              <td className="py-3 px-4 text-gray-300">
                {new Date(record.date).toLocaleDateString()}
              </td>
              <td className="py-3 px-4 text-gray-300">{record.customerName}</td>
              <td className="py-3 px-4">
                <span
                  className={
                    record.customerKarma > 70
                      ? "text-emerald-400"
                      : record.customerKarma > 40
                        ? "text-amber-400"
                        : "text-red-400"
                  }
                >
                  {record.customerKarma}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className="text-emerald-400">{record.copilotVerdict}</span>
              </td>
              <td className="py-3 px-4">
                <span className="text-red-400 font-medium">
                  {record.agentAction}
                </span>
              </td>
              <td className="py-3 px-4 text-right font-semibold text-white">
                ₹{record.orderValue.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
