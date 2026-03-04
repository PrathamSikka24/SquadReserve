import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "src/data/overrides.json");
    const data = await readFile(filePath, "utf-8");
    const overrides = JSON.parse(data);
    return NextResponse.json(overrides);
  } catch (err) {
    console.error(err);
    return NextResponse.json([], { status: 500 });
  }
}
