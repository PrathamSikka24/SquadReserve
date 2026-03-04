"use client";

import { useState, useEffect } from "react";

interface ScanAnimationProps {
  onComplete: () => void;
}

const STEPS = [
  {
    id: "vision",
    icon: "🔍",
    text: "Scanning image for manipulation artifacts...",
    delay: 1200,
  },
  {
    id: "karma",
    icon: "📊",
    text: "Cross-referencing Karma database...",
    delay: 1000,
  },
  {
    id: "synthesis",
    icon: "🧠",
    text: "Synthesizing recommendation...",
    delay: 800,
  },
];

export function ScanAnimation({ onComplete }: ScanAnimationProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (activeStep >= STEPS.length) {
      setCompleted(true);
      onComplete();
      return;
    }

    const step = STEPS[activeStep];
    const timer = setTimeout(() => {
      setActiveStep((prev) => prev + 1);
    }, step.delay);

    return () => clearTimeout(timer);
  }, [activeStep, onComplete]);

  return (
    <div className="space-y-4 py-6">
      {STEPS.map((step, index) => {
        const isActive = index === activeStep && !completed;
        const isDone = index < activeStep || completed;

        return (
          <div
            key={step.id}
            className={`flex items-center gap-3 transition-all duration-300 ${
              isDone ? "opacity-100" : isActive ? "opacity-100" : "opacity-30"
            }`}
          >
            <span
              className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm ${
                isDone
                  ? "bg-emerald-500/20 text-emerald-400"
                  : isActive
                    ? "bg-red-500/20 text-red-400 animate-pulse"
                    : "bg-gray-700 text-gray-500"
              }`}
            >
              {isDone ? "✓" : step.icon}
            </span>
            <span
              className={`text-sm ${
                isDone ? "text-gray-400" : isActive ? "text-gray-200" : "text-gray-500"
              }`}
            >
              {step.text}
            </span>
            {isActive && (
              <span className="inline-flex gap-1 ml-2">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse [animation-delay:300ms]" />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
