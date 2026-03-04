"use client";

import { useState } from "react";
import { ScanAnimation } from "./ScanAnimation";
import { VerdictBlock } from "./VerdictBlock";
import type { Ticket, Customer, Rider, CopilotResult, VerdictType } from "@/types";
import { runCopilotAnalysis } from "@/lib/copilotEngine";

interface CopilotPanelProps {
  ticket: Ticket;
  customer: Customer;
  rider: Rider;
  onDecision: (decision: VerdictType, copilotResult: CopilotResult) => void;
}

export function CopilotPanel({
  ticket,
  customer,
  rider,
  onDecision,
}: CopilotPanelProps) {
  const [phase, setPhase] = useState<"idle" | "scanning" | "complete">("idle");
  const [copilotResult, setCopilotResult] = useState<CopilotResult | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const handleRunAnalysis = () => {
    setPhase("scanning");
  };

  const handleScanComplete = () => {
    const result = runCopilotAnalysis(ticket, customer, rider);
    setCopilotResult(result);
    setPhase("complete");
  };

  const handleApproveClick = () => setShowApproveModal(true);
  const handleRejectClick = () => setShowRejectModal(true);

  const confirmApprove = () => {
    if (copilotResult) {
      onDecision("APPROVE", copilotResult);
      setShowApproveModal(false);
    }
  };

  const confirmReject = () => {
    if (copilotResult) {
      onDecision("REJECT", copilotResult);
      setShowRejectModal(false);
    }
  };

  const isLocked = phase !== "complete";

  return (
    <div className="space-y-6">
      {phase === "idle" && (
        <button
          onClick={handleRunAnalysis}
          className="w-full py-4 px-6 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <span>▶</span>
          Run Copilot Analysis
        </button>
      )}

      {phase === "scanning" && (
        <ScanAnimation onComplete={handleScanComplete} />
      )}

      {phase === "complete" && copilotResult && (
        <VerdictBlock result={copilotResult} />
      )}

      <div className="space-y-3">
        <div className="flex gap-3">
          <button
            onClick={handleApproveClick}
            disabled={isLocked}
            className={`flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
              isLocked
                ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-500 text-white"
            }`}
          >
            {isLocked ? (
              <span className="text-gray-400">🔒</span>
            ) : null}
            Approve
          </button>
          <button
            onClick={handleRejectClick}
            disabled={isLocked}
            className={`flex-1 py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
              isLocked
                ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                : "bg-red-600 hover:bg-red-500 text-white"
            }`}
          >
            {isLocked ? (
              <span className="text-gray-400">🔒</span>
            ) : null}
            Reject
          </button>
        </div>

        {isLocked && (
          <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-1">
            <span>🔒</span> Complete analysis to unlock
          </p>
        )}
      </div>

      {showApproveModal && (
        <ConfirmModal
          title="Confirm Approval"
          message="You are about to approve this refund request. This action will resolve the ticket."
          confirmLabel="Approve"
          onConfirm={confirmApprove}
          onCancel={() => setShowApproveModal(false)}
          variant="approve"
        />
      )}

      {showRejectModal && (
        <ConfirmModal
          title="Confirm Rejection"
          message="You are about to reject this refund request. This action will resolve the ticket."
          confirmLabel="Reject"
          onConfirm={confirmReject}
          onCancel={() => setShowRejectModal(false)}
          variant="reject"
        />
      )}
    </div>
  );
}

function ConfirmModal({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  variant,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant: "approve" | "reject";
}) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
        <p className="text-gray-300 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-white ${
              variant === "approve"
                ? "bg-emerald-600 hover:bg-emerald-500"
                : "bg-red-600 hover:bg-red-500"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
