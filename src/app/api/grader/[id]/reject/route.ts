import { NextResponse } from "next/server";
import { getGraderSession } from "@/lib/auth/dal";
import { rejectRequestAsFake } from "@/lib/data/store";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const grader = await getGraderSession();
  if (!grader)
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  const { id } = await params;
  const updated = await rejectRequestAsFake(id);
  if (!updated)
    return NextResponse.json(
      { error: "Solicitud inexistente o en estado no rechazable" },
      { status: 404 },
    );
  return NextResponse.json({ request: updated });
}
