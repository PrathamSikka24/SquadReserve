import { NextRequest, NextResponse } from "next/server";
import { expireSession } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }

    const result = expireSession(sessionId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Failed to expire session" }, { status: 500 });
  }
}
