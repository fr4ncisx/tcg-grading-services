import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { fetchMarketValue } from "@/lib/data/market-api";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const cardName = searchParams.get("cardName") ?? "";
  const data = await fetchMarketValue(cardName);
  return NextResponse.json(data);
}
