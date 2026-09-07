import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  return NextResponse.json({ items: [] });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const items = Array.isArray((body as { items?: unknown[] })?.items)
    ? (body as { items: unknown[] }).items
    : [];
  return NextResponse.json({ success: true, items });
}

export async function DELETE() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  return NextResponse.json({ success: true });
}
