export type TicketStatus = "pending" | "resolved" | "escalated";
export type IssueType = "quality" | "missing_item" | "wrong_item";
export type VerdictType = "APPROVE" | "REJECT" | "ESCALATE";
export type CustomerTier = "Bronze" | "Silver" | "Gold" | "Platinum";

export interface Ticket {
  id: string;
  createdAt: string;
  status: TicketStatus;
  issue: string;
  issueType: IssueType;
  orderValue: number;
  customerId: string;
  riderId: string;
  attachedImage: string;
  agentId: string | null;
  copilotRun: boolean;
  copilotResult: CopilotResult | null;
  agentDecision: VerdictType | null;
}

export interface Customer {
  id: string;
  name: string;
  karmaScore: number;
  totalOrders: number;
  refundsClaimed: number;
  refundApprovalRate: number;
  accountAgeDays: number;
  tier: CustomerTier;
  lastRefundDate: string;
}

export interface Rider {
  id: string;
  name: string;
  karmaScore: number;
  tamperingStrikes: number;
  totalDeliveries: number;
  complaintRate: number;
  onboardedDays: number;
}

export interface VisionResult {
  status: "FRAUD_DETECTED" | "PASSED" | "INCONCLUSIVE";
  confidence: number;
  detail: string;
}

export interface CopilotResult {
  verdictType: VerdictType;
  confidenceScore: number;
  visionResult: VisionResult;
  karmaScore: number;
  reasoning: string[];
  riskFlags: string[];
  positiveSignals: string[];
  timestamp: string;
}

export interface OverrideRecord {
  ticketId: string;
  date: string;
  customerId: string;
  customerName: string;
  customerKarma: number;
  copilotVerdict: VerdictType;
  agentAction: VerdictType;
  orderValue: number;
}
