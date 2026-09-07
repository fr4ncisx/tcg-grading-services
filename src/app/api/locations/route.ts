import { NextResponse } from "next/server";
import { citiesForProvince } from "@/lib/data/argentina-locations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const province = searchParams.get("province");
  if (!province) return NextResponse.json({ cities: [] });
  const cities = citiesForProvince(province);
  return NextResponse.json({ cities });
}
