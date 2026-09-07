import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { reportVisibleSync, requestVisibleSync } from "@/lib/data/store";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = (searchParams.get("id") ?? "").replace(/^req-|^rep-/, "");
  if (!id) return NextResponse.json({ exists: false });

  const exists =
    kind === "report"
      ? reportVisibleSync(session.uid, id)
      : requestVisibleSync(session.uid, id);

  return NextResponse.json({ exists });
}
