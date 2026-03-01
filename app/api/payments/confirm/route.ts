import { NextRequest, NextResponse } from "next/server";
import { confirmPayment } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, userId } = await request.json();
    if (!sessionId || !userId) {
      return NextResponse.json({ error: "sessionId and userId are required" }, { status: 400 });
    }

    const result = confirmPayment(sessionId, userId);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Payment confirmation failed" }, { status: 500 });
  }
}
