import { NextRequest, NextResponse } from "next/server";
import { getSessionById, getSessionMembers } from "@/lib/queries";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = getSessionById(id);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const members = getSessionMembers(id);
    const now = Math.floor(Date.now() / 1000);
    const secondsRemaining = Math.max(0, session.expires_at - now);

    return NextResponse.json({
      session,
      members,
      secondsRemaining,
      paidCount: members.filter((m) => m.payment_status === "PAID").length,
      totalCount: members.length,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 });
  }
}
