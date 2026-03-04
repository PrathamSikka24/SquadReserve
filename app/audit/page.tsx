"use client";

import { useState, useEffect } from "react";
import { AuditTable } from "@/components/AuditTable";
import type { OverrideRecord } from "@/types";

export default function AuditPage() {
  const [overrides, setOverrides] = useState<OverrideRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverrides() {
      try {
        const res = await fetch("/api/overrides");
        const data = await res.json();
        setOverrides(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchOverrides();
  }, []);

  const totalOverrides = overrides.length;
  const totalValueLost = overrides.reduce((sum, o) => sum + o.orderValue, 0);
  const overrideRate = 0;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white mb-1">
        Agent Override Audit Log
      </h1>
      <p className="text-gray-400 text-sm mb-6">
        Cases where Copilot recommended APPROVE but agent rejected
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
            Total Overrides
          </p>
          <p className="text-2xl font-semibold text-white">
            {loading ? "—" : totalOverrides}
          </p>
        </div>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
            Override Rate
          </p>
          <p className="text-2xl font-semibold text-white">
            {loading ? "—" : `${overrideRate}%`}
          </p>
        </div>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
            Potential ₹ Value Lost
          </p>
          <p className="text-2xl font-semibold text-white">
            {loading ? "—" : `₹${totalValueLost.toLocaleString()}`}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 bg-gray-800/50 rounded-lg animate-pulse" />
      ) : (
        <AuditTable overrides={overrides} />
      )}
    </div>
  );
}
