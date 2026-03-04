"use client";

import { useState, useEffect } from "react";
import { TicketCard } from "@/components/TicketCard";
import type { Ticket, Customer } from "@/types";

type FilterTab = "all" | "pending" | "resolved" | "escalated";

export default function TicketQueuePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [customers, setCustomers] = useState<Record<string, Customer>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>("all");

  useEffect(() => {
    async function fetchData() {
      try {
        const [ticketsRes, customersRes] = await Promise.all([
          fetch("/api/tickets"),
          fetch("/api/customers"),
        ]);
        const ticketsData = await ticketsRes.json();
        const customersData = await customersRes.json();

        setTickets(ticketsData);
        const customerMap: Record<string, Customer> = {};
        customersData.forEach((c: Customer) => {
          customerMap[c.id] = c;
        });
        setCustomers(customerMap);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredTickets =
    filter === "all"
      ? tickets
      : tickets.filter((t) => t.status === filter);

  const pendingCount = tickets.filter((t) => t.status === "pending").length;

  const tabs: { type: FilterTab; label: string }[] = [
    { type: "all", label: "All" },
    { type: "pending", label: "Pending" },
    { type: "resolved", label: "Resolved" },
    { type: "escalated", label: "Escalated" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white mb-1">
        Refund Request Queue
      </h1>
      <p className="text-gray-400 text-sm mb-6">
        {pendingCount} pending ticket{pendingCount !== 1 ? "s" : ""}
      </p>

      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setFilter(tab.type)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.type
                ? "bg-gray-700 text-white"
                : "bg-gray-800/50 text-gray-400 hover:text-gray-300 hover:bg-gray-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-800/50 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              customer={customers[ticket.customerId] ?? null}
            />
          ))}
          {filteredTickets.length === 0 && (
            <div className="text-center py-12 text-gray-500 border border-gray-700 rounded-lg">
              No tickets match the selected filter.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
