import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { getUser, toggleUserStatus, registeredUsers } from "@/lib/data/store";
import { users as seedUsers, requests } from "@/lib/data/mocks";

const RESTRICTED = { error: "Acceso restringido" };

export async function GET(request: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json(RESTRICTED, { status: 403 });

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  const all = [...seedUsers, ...registeredUsers];
  const seen = new Set<number>();
  const unique = all.filter((u) => {
    if (seen.has(u.id)) return false;
    seen.add(u.id);
    return true;
  });

  const matched = query
    ? unique.filter(
        (u) =>
          u.email.toLowerCase().includes(query) ||
          `${u.name} ${u.lastName}`.toLowerCase().includes(query),
      )
    : unique;

  return NextResponse.json({
    users: matched.map((u) => ({
      id: u.id,
      name: u.name,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      isActive: u.isActive !== false,
      ltv: requests
        .filter((r) => r.userId === u.id)
        .reduce((acc, r) => acc + r.total, 0),
    })),
  });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json(RESTRICTED, { status: 403 });

  const body = await request.json().catch(() => null);
  const userId = Number(body?.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return NextResponse.json({ error: "userId inválido" }, { status: 400 });
  }
  const target = await getUser(userId);
  if (!target)
    return NextResponse.json(
      { error: "Usuario no encontrado" },
      { status: 404 },
    );
  if (target.role === "admin" && target.id === admin.uid) {
    return NextResponse.json(
      { error: "No podés desactivar tu propia cuenta" },
      { status: 400 },
    );
  }

  const nextActive =
    typeof body.isActive === "boolean"
      ? body.isActive
      : target.isActive === false;
  const updated = await toggleUserStatus(userId, nextActive);
  return NextResponse.json({ user: { ...updated, passwordHash: undefined } });
}
