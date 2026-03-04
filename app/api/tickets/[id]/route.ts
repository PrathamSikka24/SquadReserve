import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [ticketsData, customersData, ridersData] = await Promise.all([
      readFile(path.join(process.cwd(), "src/data/tickets.json"), "utf-8"),
      readFile(path.join(process.cwd(), "src/data/customers.json"), "utf-8"),
      readFile(path.join(process.cwd(), "src/data/riders.json"), "utf-8"),
    ]);

    const tickets = JSON.parse(ticketsData);
    const customers = JSON.parse(customersData);
    const riders = JSON.parse(ridersData);

    const ticket = tickets.find((t: { id: string }) => t.id === id);
    if (!ticket) {
      return NextResponse.json({ ticket: null, customer: null, rider: null });
    }

    const customer = customers.find(
      (c: { id: string }) => c.id === ticket.customerId
    );
    const rider = riders.find((r: { id: string }) => r.id === ticket.riderId);

    return NextResponse.json({
      ticket,
      customer: customer ?? null,
      rider: rider ?? null,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
