import { NextRequest, NextResponse } from "next/server";
import { getSeatsByShow } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const showId = searchParams.get("showId");

  if (!showId) {
    return NextResponse.json({ error: "showId is required" }, { status: 400 });
  }

  try {
    const seats = getSeatsByShow(showId);
    return NextResponse.json({ seats });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch seats" }, { status: 500 });
  }
}
