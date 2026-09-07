import type { User } from "@/lib/data/types";

export const SESSION_COOKIE = "royal_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const SECRET =
  process.env.ROYAL_AUTH_SECRET ?? "dev-only-secret-mock-no-produccion";

const DEV = process.env.NODE_ENV !== "production";

export interface Session {
  uid: number;
  email: string;
  name: string;
  lastName: string;
  role: User["role"];
  exp: number;
}

async function getCryptoKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function buf2hex(buffer: ArrayBuffer): string {
  return Array.prototype.map
    .call(new Uint8Array(buffer), (x) => ("00" + x.toString(16)).slice(-2))
    .join("");
}

function hex2buf(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes.buffer;
}

async function sign(payload: string): Promise<string> {
  const key = await getCryptoKey();
  const enc = new TextEncoder();
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return buf2hex(signature);
}

export async function signSession(user: User): Promise<string> {
  const payload: Session = {
    uid: user.id,
    email: user.email,
    name: user.name,
    lastName: user.lastName,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
  };
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const signature = await sign(body);
  return `${body}.${signature}`;
}

export async function verifySession(
  value: string | undefined,
): Promise<Session | null> {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;

  try {
    const key = await getCryptoKey();
    const enc = new TextEncoder();
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      hex2buf(sig),
      enc.encode(body),
    );

    if (!isValid) return null;

    let base64 = body.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";

    const session = JSON.parse(atob(base64)) as Session;
    if (
      typeof session.exp !== "number" ||
      session.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function hasValidSession(
  value: string | undefined,
): Promise<boolean> {
  return (await verifySession(value)) !== null;
}

export const cookieOptions = {
  name: SESSION_COOKIE,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: !DEV,
  path: "/",
  maxAge: SESSION_DURATION_SECONDS,
};
