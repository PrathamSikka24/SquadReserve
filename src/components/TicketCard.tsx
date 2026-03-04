"use client";

import Link from "next/link";
import type { Ticket, Customer } from "@/types";

interface TicketCardProps {
  ticket: Ticket;
  customer: Customer | null;
}

const TIER_STYLES: Record<string, string> = {
  Platinum: "bg-purple-500/20 text-purple-300 border-purple-500/40",
  Gold: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  Silver: "bg-gray-500/20 text-gray-300 border-gray-500/40",
  Bronze: "bg-orange-500/20 text-orange-300 border-orange-500/40",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  resolved: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  escalated: "bg-blue-500/20 text-blue-300 border-blue-500/40",
};

function formatTimeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} mins ago`;
  if (diffHours < 24) return `${diffHours} hrs ago`;
  return `${diffDays} days ago`;
}

export function TicketCard({ ticket, customer }: TicketCardProps) {
  const tierStyle = customer
    ? TIER_STYLES[customer.tier] ?? "bg-gray-500/20 text-gray-300"
    : "bg-gray-500/20 text-gray-300";
  const statusStyle = STATUS_STYLES[ticket.status] ?? STATUS_STYLES.pending;

  return (
    <Link
      href={`/ticket/${ticket.id}`}
      className="block p-4 bg-gray-800/50 border border-gray-700 rounded-lg hover:border-gray-600 hover:bg-gray-800/80 transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-mono text-sm font-semibold text-white">
              {ticket.id}
            </span>
            {customer && (
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium border ${tierStyle}`}
              >
                {customer.tier}
              </span>
            )}
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium border ${statusStyle}`}
            >
              {ticket.status}
            </span>
          </div>
          <p className="text-gray-300 text-sm mb-2 line-clamp-2">{ticket.issue}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="font-semibold text-white">
              ₹{ticket.orderValue.toLocaleString()}
            </span>
            <span>·</span>
            <span>{formatTimeAgo(ticket.createdAt)}</span>
          </div>
        </div>
        <span className="text-gray-500 group-hover:text-gray-400 transition-colors shrink-0">
          →
        </span>
      </div>
    </Link>
  );
}
