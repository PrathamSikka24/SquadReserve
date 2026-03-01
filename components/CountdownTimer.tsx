"use client";

import { useState, useEffect, useRef } from "react";

interface Props {
  expiresAt: number;
  onExpire?: () => void;
}

export default function CountdownTimer({ expiresAt, onExpire }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const onExpireRef = useRef(onExpire);
  const firedRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const update = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = Math.max(0, expiresAt - now);
      setSecondsLeft(remaining);
      if (remaining === 0 && !firedRef.current) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const progress = (secondsLeft / 480) * 100;
  const isUrgent = secondsLeft <= 120 && secondsLeft > 0;
  const isDone = secondsLeft === 0;

  const strokeColor = isDone ? "#6b7280" : isUrgent ? "#ef4444" : "#f97316";
  const circumference = 2 * Math.PI * 54;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#374151" strokeWidth="8" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums" style={{ color: strokeColor }}>
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </span>
          <span className="text-xs text-gray-500">left</span>
        </div>
      </div>
      {isUrgent && <p className="text-red-400 text-xs animate-pulse">⚡ Hurry! Seats release soon</p>}
      {isDone && <p className="text-gray-500 text-xs font-medium">Hold window closed</p>}
    </div>
  );
}
