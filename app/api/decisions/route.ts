import { NextResponse } from "next/server";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import type { OverrideRecord } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      ticketId,
      agentDecision,
      copilotVerdict,
      customerId,
      orderValue,
      customerName,
      customerKarma,
    } = body;

    if (!ticketId || !agentDecision || !copilotVerdict) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const overridesPath = path.join(process.cwd(), "src/data/overrides.json");
    const ticketsPath = path.join(process.cwd(), "src/data/tickets.json");

    if (copilotVerdict === "APPROVE" && agentDecision === "REJECT") {
      const overridesData = await readFile(overridesPath, "utf-8");
      const overrides: OverrideRecord[] = JSON.parse(overridesData);

      const newRecord: OverrideRecord = {
        ticketId,
        date: new Date().toISOString(),
        customerId: customerId ?? "",
        customerName: customerName ?? "",
        customerKarma: customerKarma ?? 0,
        copilotVerdict,
        agentAction: agentDecision,
        orderValue: orderValue ?? 0,
      };

      overrides.push(newRecord);
      await writeFile(overridesPath, JSON.stringify(overrides, null, 2));
    }

    const ticketsData = await readFile(ticketsPath, "utf-8");
    const tickets = JSON.parse(ticketsData);
    const index = tickets.findIndex((t: { id: string }) => t.id === ticketId);
    if (index !== -1) {
      tickets[index].status = "resolved";
      tickets[index].agentDecision = agentDecision;
      tickets[index].agentId = "AGENT-SARAH";
      await writeFile(ticketsPath, JSON.stringify(tickets, null, 2));
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
