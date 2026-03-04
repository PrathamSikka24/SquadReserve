"use client";

import type { CopilotResult, VerdictType } from "@/types";

interface VerdictBlockProps {
  result: CopilotResult;
}

const VERDICT_STYLES: Record<
  VerdictType,
  { bg: string; icon: string; label: string }
> = {
  APPROVE: {
    bg: "from-emerald-600/30 to-emerald-800/20 border-emerald-500/40",
    icon: "✓",
    label: "APPROVE",
  },
  REJECT: {
    bg: "from-red-600/30 to-red-800/20 border-red-500/40",
    icon: "✕",
    label: "REJECT",
  },
  ESCALATE: {
    bg: "from-amber-600/30 to-amber-800/20 border-amber-500/40",
    icon: "⚠",
    label: "ESCALATE",
  },
};

export function VerdictBlock({ result }: VerdictBlockProps) {
  const style = VERDICT_STYLES[result.verdictType];

  return (
    <div
      className={`rounded-lg border p-6 bg-gradient-to-br ${style.bg} mt-4`}
    >
      <div className="flex items-center gap-4 mb-4">
        <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white/10 text-2xl font-bold">
          {style.icon}
        </span>
        <div>
          <p className="font-mono text-lg font-bold text-white">
            [RECOMMENDATION: {style.label}]
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray="100 100"
                  strokeDashoffset={100 - result.confidenceScore}
                  className="text-white"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold">
                {result.confidenceScore}%
              </span>
            </div>
            <span className="text-sm text-gray-300">Confidence</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="text-xs font-semibold text-emerald-400/90 uppercase tracking-wider mb-2">
            Positive Signals
          </h4>
          <ul className="space-y-1">
            {result.positiveSignals.map((signal, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-emerald-400 shrink-0">✓</span>
                {signal}
              </li>
            ))}
            {result.positiveSignals.length === 0 && (
              <li className="text-sm text-gray-500 italic">None identified</li>
            )}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-red-400/90 uppercase tracking-wider mb-2">
            Risk Flags
          </h4>
          <ul className="space-y-1">
            {result.riskFlags.map((flag, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-red-400 shrink-0">⚠</span>
                {flag}
              </li>
            ))}
            {result.riskFlags.length === 0 && (
              <li className="text-sm text-gray-500 italic">None identified</li>
            )}
          </ul>
        </div>
      </div>

      <div className="mb-3">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Reasoning
        </h4>
        <ul className="space-y-1">
          {result.reasoning.map((r, i) => (
            <li key={i} className="text-sm text-gray-300">
              • {r}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-gray-500 italic">
        Vision: {result.visionResult.detail}
      </p>
    </div>
  );
}
