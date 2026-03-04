import type { Customer, Rider } from "@/types";

const TIER_BONUS: Record<string, number> = {
  Platinum: 15,
  Gold: 10,
  Silver: 5,
  Bronze: 0,
};

export function calculateKarmaScore(customer: Customer, rider: Rider): number {
  const customerWeight = customer.karmaScore * 0.5;
  const riderRiskPenalty = rider.tamperingStrikes * 12;
  const complaintBonus = rider.complaintRate > 3.5 ? 10 : 0;
  const tierBonus = TIER_BONUS[customer.tier] ?? 0;
  const refundHistoryBonus = customer.refundApprovalRate > 90 ? 8 : 0;

  const karmaScore = Math.min(
    100,
    Math.max(
      0,
      customerWeight -
        riderRiskPenalty +
        complaintBonus +
        tierBonus +
        refundHistoryBonus
    )
  );

  return Math.round(karmaScore);
}
