import { NextRequest, NextResponse } from "next/server";
import { createGroupSession } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { showId, movieTitle, orchestratorId, orchestratorName, members } = body;

    if (!showId || !movieTitle || !orchestratorId || !orchestratorName || !members?.length) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = createGroupSession({ showId, movieTitle, orchestratorId, orchestratorName, members });
    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const err = error as Error;
    if (err.message?.startsWith("SEAT_CONFLICT")) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("[API] Create session error:", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
