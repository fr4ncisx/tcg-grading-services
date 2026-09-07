import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { cookies } from "next/headers";
export async function POST() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  return NextResponse.json({ success: true });
}
