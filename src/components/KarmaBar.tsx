"use client";

interface KarmaBarProps {
  score: number;
  label?: string;
  size?: "sm" | "md";
}

export function KarmaBar({ score, label, size = "md" }: KarmaBarProps) {
  const getColor = () => {
    if (score <= 40) return "bg-red-500";
    if (score <= 70) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const heightClass = size === "sm" ? "h-2" : "h-3";

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>{label}</span>
          <span className="font-mono">{score}</span>
        </div>
      )}
      <div
        className={`w-full ${heightClass} bg-gray-700 rounded-full overflow-hidden`}
      >
        <div
          className={`${getColor()} ${heightClass} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}
