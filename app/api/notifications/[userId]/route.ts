import { NextRequest, NextResponse } from "next/server";
import { getNotificationsForUser } from "@/lib/queries";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const notifications = getNotificationsForUser(userId);
    return NextResponse.json({ notifications });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}
