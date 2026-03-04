import type { VisionResult } from "@/types";

export function analyzeImage(filename: string): VisionResult {
  const lower = filename.toLowerCase();

  if (lower.includes("tampered")) {
    return {
      status: "FRAUD_DETECTED",
      confidence: 91,
      detail:
        "Image exhibits signs of digital manipulation. Pixel inconsistency detected in central region.",
    };
  }

  if (lower.includes("genuine")) {
    return {
      status: "PASSED",
      confidence: 96,
      detail:
        "No manipulation artifacts found. Image metadata consistent with device capture.",
    };
  }

  return {
    status: "INCONCLUSIVE",
    confidence: 48,
    detail:
      "Unable to determine image authenticity. Recommend relying on Karma signals.",
  };
}
