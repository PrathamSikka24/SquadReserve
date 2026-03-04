"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CopilotPanel } from "@/components/CopilotPanel";
import { KarmaBar } from "@/components/KarmaBar";
import type { Ticket, Customer, Rider, VerdictType, CopilotResult } from "@/types";

const TIER_STYLES: Record<string, string> = {
  Platinum: "bg-purple-500/20 text-purple-300 border-purple-500/40",
  Gold: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  Silver: "bg-gray-500/20 text-gray-300 border-gray-500/40",
  Bronze: "bg-orange-500/20 text-orange-300 border-orange-500/40",
};

const ISSUE_TYPE_STYLES: Record<string, string> = {
  quality: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  missing_item: "bg-blue-500/20 text-blue-300 border-blue-500/40",
  wrong_item: "bg-purple-500/20 text-purple-300 border-purple-500/40",
};

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [rider, setRider] = useState<Rider | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/tickets/${id}`);
        const data = await res.json();
        if (!data.ticket) {
          setTicket(null);
          setCustomer(null);
          setRider(null);
          setLoading(false);
          return;
        }
        setTicket(data.ticket);
        setCustomer(data.customer);
        setRider(data.rider);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleDecision = async (
    decision: VerdictType,
    copilotResult: CopilotResult
  ) => {
    if (!ticket) return;

    await fetch("/api/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticketId: ticket.id,
        agentDecision: decision,
        copilotVerdict: copilotResult.verdictType,
        customerId: ticket.customerId,
        orderValue: ticket.orderValue,
        customerName: customer?.name ?? "",
        customerKarma: customer?.karmaScore ?? 0,
      }),
    });

    setTicket((prev) =>
      prev
        ? {
            ...prev,
            status: "resolved",
            agentDecision: decision,
            copilotRun: true,
            copilotResult,
          }
        : null
    );

    router.push("/");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-800 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="h-32 bg-gray-800 rounded animate-pulse" />
            <div className="h-24 bg-gray-800 rounded animate-pulse" />
            <div className="h-24 bg-gray-800 rounded animate-pulse" />
          </div>
          <div className="h-64 bg-gray-800 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!ticket || !customer || !rider) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Ticket not found.</p>
        <Link href="/" className="text-red-500 hover:underline">
          Return to Queue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="text-gray-400 hover:text-white transition-colors"
        >
          ← Queue
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h1 className="text-xl font-semibold font-mono text-white">
                {ticket.id}
              </h1>
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium border ${ISSUE_TYPE_STYLES[ticket.issueType] ?? "bg-gray-500/20"}`}
              >
                {ticket.issueType.replace("_", " ")}
              </span>
              <span className="text-sm text-gray-500">
                {new Date(ticket.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-gray-300">{ticket.issue}</p>
            <p className="text-lg font-semibold text-white mt-2">
              ₹{ticket.orderValue.toLocaleString()}
            </p>
          </div>

          <div className="border border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">
              Attached Evidence
            </h3>
            <div className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
              <span className="text-sm text-gray-500 font-mono">
                {ticket.attachedImage}
              </span>
            </div>
          </div>

          <div className="border border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">
              Customer Profile
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{customer.name}</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium border ${TIER_STYLES[customer.tier] ?? ""}`}
                >
                  {customer.tier}
                </span>
              </div>
              <KarmaBar score={customer.karmaScore} label="Karma" />
              <div className="flex gap-4 text-xs text-gray-400">
                <span>{customer.totalOrders} orders</span>
                <span>{customer.refundsClaimed} refunds claimed</span>
                <span>{customer.refundApprovalRate}% approval rate</span>
              </div>
            </div>
          </div>

          <div className="border border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">
              Rider Profile
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{rider.name}</span>
                {rider.tamperingStrikes > 0 && (
                  <span className="flex items-center gap-1 text-red-400 text-xs">
                    <span>⚠</span>
                    {rider.tamperingStrikes} tampering strike
                    {rider.tamperingStrikes > 1 ? "s" : ""}
                  </span>
                )}
              </div>
              <KarmaBar score={rider.karmaScore} label="Karma" />
              <div className="flex gap-4 text-xs text-gray-400">
                <span>{rider.totalDeliveries} deliveries</span>
                <span>{rider.complaintRate}% complaint rate</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-6">
          <div className="border border-gray-700 rounded-lg p-6 bg-gray-900/50">
            <h2 className="text-lg font-semibold text-white mb-4">
              Copilot Analysis
            </h2>
            <CopilotPanel
              ticket={ticket}
              customer={customer}
              rider={rider}
              onDecision={handleDecision}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
