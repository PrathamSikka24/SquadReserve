import type {
  Ticket,
  Customer,
  Rider,
  CopilotResult,
  VerdictType,
} from "@/types";
import { analyzeImage } from "./visionEngine";
import { calculateKarmaScore } from "./karmaEngine";

export function runCopilotAnalysis(
  ticket: Ticket,
  customer: Customer,
  rider: Rider
): CopilotResult {
  const visionResult = analyzeImage(ticket.attachedImage);
  const karmaScore = calculateKarmaScore(customer, rider);

  const reasoning: string[] = [];
  const riskFlags: string[] = [];
  const positiveSignals: string[] = [];

  // Build risk flags
  if (rider.tamperingStrikes > 0) {
    riskFlags.push(
      `Rider has ${rider.tamperingStrikes} tampering strike${rider.tamperingStrikes > 1 ? "s" : ""}`
    );
  }
  if (visionResult.status === "FRAUD_DETECTED") {
    riskFlags.push("Image: Digital manipulation detected");
  }
  if (visionResult.status === "INCONCLUSIVE") {
    riskFlags.push("Image: Inconclusive");
  }
  if (customer.refundApprovalRate < 70) {
    riskFlags.push(`Low refund approval history (${customer.refundApprovalRate}%)`);
  }
  if (customer.karmaScore < 50) {
    riskFlags.push(`Low customer karma (${customer.karmaScore})`);
  }

  // Build positive signals
  if (customer.tier !== "Bronze") {
    positiveSignals.push(`Customer is ${customer.tier} tier`);
  }
  if (customer.totalOrders > 100) {
    positiveSignals.push(`${customer.totalOrders} lifetime orders`);
  }
  if (customer.refundApprovalRate > 90) {
    positiveSignals.push(`Strong refund history (${customer.refundApprovalRate}% approval)`);
  }
  if (rider.tamperingStrikes === 0) {
    positiveSignals.push("Rider has no tampering strikes");
  }
  if (visionResult.status === "PASSED") {
    positiveSignals.push("Image authenticity verified");
  }

  let verdictType: VerdictType;
  const vision = visionResult.status;

  if (vision === "FRAUD_DETECTED" && karmaScore < 60) {
    verdictType = "REJECT";
    reasoning.push("Image exhibits digital manipulation with low trust signals.");
    reasoning.push("Combined risk profile indicates high-confidence anomaly.");
  } else if (vision === "FRAUD_DETECTED" && karmaScore > 80) {
    verdictType = "ESCALATE";
    reasoning.push("Image irregularity detected but customer has elevated trust profile.");
    reasoning.push("Requires human supervisor review for VIP handling.");
  } else if (vision === "PASSED" && karmaScore > 65) {
    verdictType = "APPROVE";
    reasoning.push("Image authenticity verified with strong customer trust signals.");
    reasoning.push("Risk profile within acceptable parameters.");
  } else if (vision === "PASSED" && karmaScore < 40) {
    verdictType = "REJECT";
    reasoning.push("Image passed but customer history suggests repeat claim pattern.");
    reasoning.push("Trust score below threshold for automated approval.");
  } else if (vision === "INCONCLUSIVE") {
    if (karmaScore > 70) {
      verdictType = "APPROVE";
      reasoning.push("Image inconclusive; decision based on strong Karma signals.");
      reasoning.push("Customer trust profile supports approval.");
    } else if (karmaScore >= 40 && karmaScore <= 70) {
      verdictType = "ESCALATE";
      reasoning.push("Image inconclusive with mixed Karma signals.");
      reasoning.push("Recommend human review for balanced assessment.");
    } else {
      verdictType = "REJECT";
      reasoning.push("Image inconclusive with low trust signals.");
      reasoning.push("Insufficient evidence to support approval.");
    }
  } else {
    verdictType = "ESCALATE";
    reasoning.push("Mixed signals between vision and Karma analysis.");
    reasoning.push("Recommend human supervisor review.");
  }

  const confidenceScore = Math.round(
    (visionResult.confidence * 0.4 + karmaScore * 0.6)
  );

  return {
    verdictType,
    confidenceScore: Math.min(100, Math.max(0, confidenceScore)),
    visionResult,
    karmaScore,
    reasoning,
    riskFlags,
    positiveSignals,
    timestamp: new Date().toISOString(),
  };
}
