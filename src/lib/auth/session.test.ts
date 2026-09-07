import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "./session";
import type { User } from "@/lib/data/types";

function user(overrides?: Partial<User>): User {
  return {
    id: 1,
    name: "Test",
    lastName: "User",
    email: "test@demo.rmc",
    role: "collector",
    registeredAt: "2026-01-01",
    ...overrides,
  } as User;
}

describe("session", () => {
  it("firma y verifica roundtrip", async () => {
    const token = await signSession(user());
    const session = await verifySession(token);
    expect(session?.uid).toBe(1);
    expect(session?.email).toBe("test@demo.rmc");
  });

  it("rechaza firma inválida", async () => {
    const token = await signSession(user());
    const tampered = token.split(".")[0] + ".00" + token.split(".")[1].slice(2);
    expect(await verifySession(tampered)).toBeNull();
  });

  it("rechaza expirada", async () => {
    const token = await signSession(user());
    const [body] = token.split(".");
    let b64 = body.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const payload = JSON.parse(Buffer.from(b64, "base64").toString());
    payload.exp = Math.floor(Date.now() / 1000) - 10;
    const newBody = Buffer.from(JSON.stringify(payload))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const fake = `${newBody}.${token.split(".")[1]}`;
    expect(await verifySession(fake)).toBeNull();
  });
});
