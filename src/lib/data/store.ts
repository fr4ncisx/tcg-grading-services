import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { readFileSync as readFileSyncRaw } from "node:fs";
import path from "node:path";
import type {
  Address,
  ContactMessage,
  ContactThread,
  ContactThreadStatus,
  ContactTopic,
  DiscountCode,
  ErrorReport,
  ErrorReportStatus,
  GradingRequest,
  LoyaltyRule,
  Payment,
  ReservationType,
  Service,
  StockReservation,
  SystemSettings,
  User,
} from "@/lib/data/types";
import {
  addresses as seedAddresses,
  certificates as seedCertificates,
  contactThreads as seedContactThreads,
  discountCodes as seedDiscountCodes,
  errorReports as seedErrorReports,
  gradingReports as gradingReportsSeed,
  loyaltyRules as seedLoyaltyRules,
  requests as seedRequests,
  services as seedServices,
  systemSettings as seedSystemSettings,
  users as seedUsers,
} from "@/lib/data/mocks";
import {
  cards as catalogCards,
  sets as catalogSets,
  games as catalogGames,
} from "@/lib/data/catalog";
import { SITE_DOMAIN } from "@/lib/data/site-config";
import { effectiveStatus } from "@/lib/data/status";
import { sendEmail } from "@/lib/emails/mailer";
import LoyaltyRewardEmail from "@/lib/emails/templates/loyalty-reward-email";
import StockAvailableEmail from "@/lib/emails/templates/stock-available-email";
import { discountLabel } from "@/lib/data/discounts";
import { calculateAvailableGradedCaseStock } from "@/lib/data/inventory";
import { calculateBusinessHoursExpiration } from "@/lib/data/business-hours";

const DIR = path.join(process.cwd(), ".royal-mock");
const DB_FILE = path.join(DIR, "db.json");

export interface IncidentTraceRecord {
  traceId: string;
  signature: string;
  createdAt: string;
  expiresAt: string;
}

interface Db {
  requests: GradingRequest[];
  addresses: Address[];
  payments: Payment[];
  users: User[];
  services?: Service[];
  discountCodes?: DiscountCode[];
  loyaltyRules?: LoyaltyRule[];
  systemSettings?: SystemSettings;
  contactThreads?: ContactThread[];
  errorReports?: ErrorReport[];
  activeIncidentTraces?: IncidentTraceRecord[];
}

let chain: Promise<unknown> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = chain.then(fn, fn);
  chain = next.catch(() => {});
  return next;
}

async function readRaw(): Promise<Db> {
  try {
    const raw = await readFile(DB_FILE, "utf-8");
    const db = JSON.parse(raw) as Db;
    return {
      requests: Array.isArray(db.requests) ? db.requests : [],
      addresses: Array.isArray(db.addresses) ? db.addresses : [],
      payments: Array.isArray(db.payments) ? db.payments : [],
      users: Array.isArray(db.users) ? db.users : [],
      services: Array.isArray(db.services) ? db.services : undefined,
      discountCodes: Array.isArray(db.discountCodes)
        ? db.discountCodes
        : undefined,
      loyaltyRules: Array.isArray(db.loyaltyRules)
        ? db.loyaltyRules
        : undefined,
      systemSettings: db.systemSettings ?? undefined,
      contactThreads: Array.isArray(db.contactThreads)
        ? db.contactThreads
        : undefined,
      errorReports: Array.isArray(db.errorReports)
        ? db.errorReports
        : undefined,
      activeIncidentTraces: Array.isArray(db.activeIncidentTraces)
        ? db.activeIncidentTraces
        : undefined,
    };
  } catch {
    return { requests: [], addresses: [], payments: [], users: [] };
  }
}

async function simulateLatency(): Promise<void> {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_E2E !== "true" &&
    !process.env.CI
  ) {
    await new Promise((resolve) => setTimeout(resolve, 220));
  }
}

export async function readDb(): Promise<Db> {
  await chain;
  await simulateLatency();
  return readRaw();
}

async function writeDb(db: Db): Promise<void> {
  await mkdir(DIR, { recursive: true });
  const tmp = path.join(
    DIR,
    `db.${Date.now()}.${crypto.randomUUID().split("-")[0]}.tmp`,
  );
  await writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
  try {
    await rename(tmp, DB_FILE);
  } catch {
    await writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  }
}

function transaction<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  return enqueue(async () => {
    const db = await readRaw();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
}

export async function requestsFor(uid: number): Promise<GradingRequest[]> {
  const db = await readDb();
  const dbRequests = db.requests.filter((s) => s.userId === uid);
  const userSeeds = seedRequests.filter((s) => s.userId === uid);
  return [
    ...dbRequests,
    ...userSeeds.filter((s) => !dbRequests.some((d) => d.id === s.id)),
  ];
}

export async function requestFor(
  userId: number,
  requestId: string,
): Promise<GradingRequest | undefined> {
  const db = await readDb();
  const all = [...db.requests, ...seedRequests];
  return all.find(
    (s) =>
      s.userId === userId &&
      (s.id === requestId ||
        s.id === `req-${requestId}` ||
        s.id === requestId.replace(/^req-/, "") ||
        s.trackingNumber === `#${requestId}` ||
        s.trackingNumber.replace(/\D/g, "") === requestId),
  );
}

export function createRequest(
  request: GradingRequest,
  payment: Payment,
  reservationId?: string,
): Promise<GradingRequest> {
  return transaction(async (db) => {
    const cardQty =
      request.items?.reduce((sum, item) => sum + item.quantity, 0) ||
      request.cardEntries?.reduce((sum, item) => sum + item.quantity, 0) ||
      1;

    const settings = db.systemSettings ?? seedSystemSettings;
    const reservations = settings.stockReservations ?? [];

    if (reservationId) {
      const rIdx = reservations.findIndex((r) => r.id === reservationId);
      if (rIdx >= 0) {
        reservations.splice(rIdx, 1);
      }
    }

    if (request.paymentMethod === "transfer") {
      const transferExpiresAt =
        request.transferExpiresAt ??
        calculateBusinessHoursExpiration(
          new Date(request.createdAt),
          48,
        ).toISOString();
      request.transferExpiresAt = transferExpiresAt;

      reservations.push({
        id: `res-trans-${request.id}`,
        type: "transfer_48h",
        requestId: request.id,
        userId: request.userId,
        quantity: cardQty,
        createdAt: request.createdAt,
        expiresAt: transferExpiresAt,
      });

      db.systemSettings = {
        ...settings,
        stockReservations: reservations,
      };
    } else {
      db.systemSettings = {
        ...settings,
        acrylicSlabStock: Math.max(0, settings.acrylicSlabStock - cardQty),
        stockReservations: reservations,
      };
    }

    db.requests.push(request);
    db.payments.push(payment);
    return request;
  });
}

export async function findRequestIdByIdempotencyKey(
  userId: number,
  idempotencyKey: string,
): Promise<GradingRequest | undefined> {
  const db = await readDb();
  return db.requests.find(
    (r) => r.userId === userId && r.idempotencyKey === idempotencyKey,
  );
}

function normalizeRequestId(requestId: string): string[] {
  const stripped = requestId.replace(/^req-/, "");
  const candidates = new Set([requestId, `req-${requestId}`, stripped]);
  const digits = requestId.replace(/\D/g, "");
  if (digits) candidates.add(digits);
  return [...candidates];
}

export function requestVisibleSync(userId: number, requestId: string): boolean {
  const candidates = new Set(normalizeRequestId(requestId));
  const seedOwned = seedRequests.some(
    (s) => s.userId === userId && candidates.has(s.id),
  );
  if (seedOwned) return true;
  try {
    const raw = readFileSyncRaw(DB_FILE, "utf-8");
    const db = JSON.parse(raw) as {
      requests?: Array<{
        id?: string;
        userId?: number;
        trackingNumber?: string;
      }>;
    };
    return (db.requests ?? []).some((r) => {
      if (r.userId !== userId) return false;
      if (typeof r.id === "string" && candidates.has(r.id)) return true;
      const digits = (r.trackingNumber ?? "").replace(/\D/g, "");
      return digits.length > 0 && candidates.has(digits);
    });
  } catch {
    return false;
  }
}

export function reportVisibleSync(userId: number, reportId: string): boolean {
  const candidates = new Set([
    reportId,
    `rep-${reportId}`,
    reportId.replace(/^rep-/, ""),
  ]);
  const ownedSeedRequestIds = new Set(
    seedRequests.filter((s) => s.userId === userId).map((s) => s.id),
  );
  const seedOwned = gradingReportsSeed.some(
    (rep) => candidates.has(rep.id) && ownedSeedRequestIds.has(rep.requestId),
  );
  if (seedOwned) return true;
  try {
    const raw = readFileSyncRaw(DB_FILE, "utf-8");
    const db = JSON.parse(raw) as {
      requests?: Array<{ id?: string; userId?: number }>;
      reports?: Array<{ id?: string; requestId?: string }>;
    };
    const ownedDbRequestIds = new Set(
      (db.requests ?? [])
        .filter((r) => r.userId === userId && typeof r.id === "string")
        .map((r) => r.id as string),
    );
    return (db.reports ?? []).some(
      (rep) =>
        typeof rep.id === "string" &&
        candidates.has(rep.id) &&
        typeof rep.requestId === "string" &&
        (ownedDbRequestIds.has(rep.requestId) ||
          ownedSeedRequestIds.has(rep.requestId)),
    );
  } catch {
    return false;
  }
}

const REJECTABLE_STATUSES: GradingRequest["status"][] = [
  "paid",
  "received",
  "in_progress",
  "completed",
];

export function rejectRequestAsFake(
  requestId: string,
): Promise<GradingRequest | undefined> {
  return transaction(async (db) => {
    const normalized = requestId.replace(/^req-/, "");
    const candidates = [requestId, `req-${normalized}`];
    const dbIndex = db.requests.findIndex((r) => candidates.includes(r.id));
    if (dbIndex >= 0) {
      const current = db.requests[dbIndex];
      if (!REJECTABLE_STATUSES.includes(current.status)) return undefined;
      const updated: GradingRequest = {
        ...current,
        status: "authentication_failed",
      };
      db.requests[dbIndex] = updated;
      return updated;
    }
    const seed = seedRequests.find((r) => candidates.includes(r.id));
    if (
      !seed ||
      !REJECTABLE_STATUSES.includes(effectiveStatus(seed as GradingRequest))
    )
      return undefined;
    const rejected: GradingRequest = {
      ...seed,
      status: "authentication_failed",
    };
    db.requests.push(rejected);
    return rejected;
  });
}

export async function addressesFor(uid: number): Promise<Address[]> {
  const db = await readDb();
  const dbAddresses = db.addresses.filter((d) => d.userId === uid);
  if (dbAddresses.length > 0) return dbAddresses;
  return seedAddresses.filter((d) => d.userId === uid);
}

export async function primaryAddressFor(
  uid: number,
): Promise<Address | undefined> {
  const db = await readDb();
  return (
    db.addresses.find((d) => d.userId === uid && d.isPrimary) ??
    db.addresses.find((d) => d.userId === uid) ??
    seedAddresses.find((d) => d.userId === uid && d.isPrimary) ??
    seedAddresses.find((d) => d.userId === uid)
  );
}

export function addAddress(address: Address): Promise<Address> {
  return transaction(async (db) => {
    const all = [...db.addresses, ...seedAddresses];
    const nextId = all.reduce((max, a) => Math.max(max, Number(a.id)), 0) + 1;
    const finalAddress = { ...address, id: nextId };
    db.addresses.push(finalAddress);
    return finalAddress;
  });
}

export function updatePrimaryAddress(
  userId: number,
  patch: Omit<Address, "id" | "userId" | "isPrimary">,
): Promise<Address> {
  return transaction(async (db) => {
    const existingIndex = db.addresses.findIndex(
      (a) => a.userId === userId && a.isPrimary,
    );
    if (existingIndex >= 0) {
      const updated: Address = { ...db.addresses[existingIndex], ...patch };
      db.addresses[existingIndex] = updated;
      return updated;
    }
    const fallbackIndex = db.addresses.findIndex((a) => a.userId === userId);
    if (fallbackIndex >= 0) {
      const updated: Address = {
        ...db.addresses[fallbackIndex],
        ...patch,
        isPrimary: true,
      };
      db.addresses[fallbackIndex] = updated;
      return updated;
    }
    const nextId =
      db.addresses.reduce((max, a) => Math.max(max, Number(a.id)), 0) + 1;
    const newAddress: Address = {
      id: nextId,
      userId,
      ...patch,
      isPrimary: true,
    };
    db.addresses.push(newAddress);
    return newAddress;
  });
}

export async function paymentForRequest(
  requestId: string,
): Promise<Payment | undefined> {
  const db = await readDb();
  return db.payments.find((p) => p.requestId === requestId);
}

export async function getUser(uid: number): Promise<User | undefined> {
  const db = await readDb();
  return (
    db.users.find((u) => u.id === uid) ?? seedUsers.find((u) => u.id === uid)
  );
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const db = await readDb();
  const lower = email.toLowerCase();
  return (
    db.users.find((u) => u.email.toLowerCase() === lower) ??
    seedUsers.find((u) => u.email.toLowerCase() === lower)
  );
}

export function updateUser(uid: number, patch: Partial<User>): Promise<User> {
  return transaction(async (db) => {
    const user = db.users.find((u) => u.id === uid);
    if (user) {
      Object.assign(user, patch);
      return user;
    }
    const seed = seedUsers.find((u) => u.id === uid);
    if (!seed) throw new Error("Usuario no encontrado");
    const copy: User = { ...seed, ...patch };
    db.users.push(copy);
    return copy;
  });
}

export function isProfileComplete(
  user: User | null | undefined,
  address?: Address | null,
): boolean {
  if (!user) return false;
  const hasName = Boolean(user.name && user.name.trim().length >= 2);
  const hasLastName = Boolean(
    user.lastName && user.lastName.trim().length >= 2,
  );
  const hasPhone = Boolean(user.phone && user.phone.trim().length >= 6);
  const hasBirthDate = Boolean(
    user.birthDate && user.birthDate.trim().length > 0,
  );
  const isArgentina =
    !user.country || user.country === "Argentina" || user.country === "AR";
  const cleanDni = (user.dni || "").replace(/\D/g, "");
  const hasDni = isArgentina ? cleanDni.length >= 7 : true;
  const hasAddress = Boolean(
    address &&
    address.street &&
    address.street.trim().length >= 3 &&
    address.city &&
    address.city.trim().length >= 1 &&
    address.region &&
    address.region.trim().length >= 1 &&
    address.postalCode &&
    address.postalCode.trim().length >= 3,
  );
  return (
    hasName && hasLastName && hasPhone && hasBirthDate && hasDni && hasAddress
  );
}

export async function createOrFindGoogleUser(profile: {
  email: string;
  name: string;
  lastName?: string;
}): Promise<{ user: User; isNew: boolean }> {
  const existing = await getUserByEmail(profile.email);
  if (existing) return { user: existing, isNew: false };
  return transaction(async (db) => {
    const allUsers = [...db.users, ...seedUsers];
    const nextId = allUsers.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newUser: User = {
      id: nextId,
      name: profile.name,
      lastName: profile.lastName ?? "",
      email: profile.email,
      role: "collector",
      registeredAt: new Date().toISOString().slice(0, 10),
      isActive: true,
    };
    db.users.push(newUser);
    return { user: newUser, isNew: true };
  });
}

export async function registerUser(data: {
  name: string;
  lastName: string;
  email: string;
  password: string;
  birthDate: string;
  country: string;
  dni?: string;
  phone: string;
  region?: string;
  city?: string;
  postalCode?: string;
  street?: string;
}): Promise<User> {
  const existing = await getUserByEmail(data.email);
  if (existing) throw new Error("Ya existe una cuenta con ese correo");
  return transaction(async (db) => {
    const allUsers = [...db.users, ...seedUsers];
    const nextId = allUsers.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newUser: User = {
      id: nextId,
      name: data.name,
      lastName: data.lastName,
      email: data.email,
      passwordHash: data.password,
      birthDate: data.birthDate,
      country: data.country,
      dni: data.dni,
      phone: data.phone,
      role: "collector",
      registeredAt: new Date().toISOString().slice(0, 10),
      isActive: true,
      privacyPolicyVersion: "2026.1",
      privacyAcceptedAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    if (data.street || data.city) {
      const addr: Address = {
        id:
          [...db.addresses, ...seedAddresses].reduce(
            (m, a) => Math.max(m, Number(a.id)),
            0,
          ) + 1,
        userId: nextId,
        country: data.country,
        region: data.region ?? "",
        city: data.city ?? "",
        postalCode: data.postalCode ?? "",
        street: data.street ?? "",
        isPrimary: true,
      };
      db.addresses.push(addr);
    }
    return newUser;
  });
}

export async function changePassword(
  uid: number,
  newPassword: string,
): Promise<void> {
  await updateUser(uid, { passwordHash: newPassword });
}

export async function nextIds(): Promise<{ request: number; payment: number }> {
  const db = await readDb();
  const allReq = [...db.requests, ...seedRequests];
  const maxReq = allReq.reduce((m, r) => {
    const n = parseInt(r.trackingNumber.replace(/\D/g, ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 100000);
  return { request: maxReq + 1, payment: Date.now() };
}

export async function getDynamicServices(): Promise<Service[]> {
  const db = await readDb();
  if (db.services) return db.services;
  return seedServices;
}

export function updateService(
  id: number,
  patch: Partial<Service>,
): Promise<Service> {
  return transaction(async (db) => {
    if (!db.services) db.services = [...seedServices];
    const idx = db.services.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error("Servicio no encontrado");
    db.services[idx] = { ...db.services[idx], ...patch };
    return db.services[idx];
  });
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const db = await readDb();
  return db.systemSettings ?? seedSystemSettings;
}

export function updateSystemSettings(
  patch: Partial<SystemSettings>,
): Promise<SystemSettings> {
  return transaction(async (db) => {
    const current = db.systemSettings ?? seedSystemSettings;
    const updated = { ...current, ...patch };
    db.systemSettings = updated;
    return updated;
  });
}

export function confirmRequestPayment(
  requestId: string,
  reference?: string,
): Promise<GradingRequest | undefined> {
  return transaction(async (db) => {
    const normalized = requestId.replace(/^req-/, "");
    const candidates = [requestId, `req-${normalized}`];
    const dbIndex = db.requests.findIndex((r) => candidates.includes(r.id));
    if (dbIndex >= 0) {
      const current = db.requests[dbIndex];
      const updated: GradingRequest = {
        ...current,
        status: "paid",
        receiptUrl: reference ? `ref:${reference}` : current.receiptUrl,
      };
      db.requests[dbIndex] = updated;

      const cardQty =
        current.items?.reduce((sum, item) => sum + item.quantity, 0) ||
        current.cardEntries?.reduce((sum, item) => sum + item.quantity, 0) ||
        1;
      const settings = db.systemSettings ?? seedSystemSettings;
      const reservations = settings.stockReservations ?? [];
      const resIdx = reservations.findIndex(
        (r) =>
          candidates.includes(r.requestId ?? "") || candidates.includes(r.id),
      );
      if (resIdx >= 0) {
        reservations.splice(resIdx, 1);
      }
      db.systemSettings = {
        ...settings,
        acrylicSlabStock: Math.max(0, settings.acrylicSlabStock - cardQty),
        stockReservations: reservations,
      };

      const paymentIndex = db.payments.findIndex((p) =>
        candidates.includes(p.requestId),
      );
      if (paymentIndex >= 0) {
        db.payments[paymentIndex] = {
          ...db.payments[paymentIndex],
          status: "completed",
        };
      }
      return updated;
    }
    return undefined;
  });
}

export async function getDiscountCodes(): Promise<DiscountCode[]> {
  const db = await readDb();
  const all = [...(db.discountCodes ?? []), ...seedDiscountCodes];
  const map = new Map<number, DiscountCode>();
  for (const c of all) if (!map.has(c.id)) map.set(c.id, c);
  for (const c of db.discountCodes ?? []) map.set(c.id, c);
  return Array.from(map.values());
}

export function updateDiscountCode(
  id: number,
  patch: Partial<DiscountCode>,
): Promise<DiscountCode> {
  return transaction(async (db) => {
    if (!db.discountCodes) db.discountCodes = [...seedDiscountCodes];
    const idx = db.discountCodes.findIndex((c) => c.id === id);
    if (idx < 0) {
      const seed = seedDiscountCodes.find((c) => c.id === id);
      if (!seed) throw new Error("Cupón no encontrado");
      const copy = { ...seed, ...patch };
      db.discountCodes.push(copy);
      return copy;
    }
    db.discountCodes[idx] = { ...db.discountCodes[idx], ...patch };
    return db.discountCodes[idx];
  });
}

export function createDiscountCode(
  data: Omit<DiscountCode, "id">,
): Promise<DiscountCode> {
  return transaction(async (db) => {
    if (!db.discountCodes) db.discountCodes = [...seedDiscountCodes];
    const nextId =
      [...db.discountCodes, ...seedDiscountCodes].reduce(
        (m, c) => Math.max(m, c.id),
        0,
      ) + 1;
    const created: DiscountCode = { ...data, id: nextId };
    db.discountCodes.push(created);
    return created;
  });
}

export function recordDiscountUsage(
  codeStr: string,
  userId: number,
): Promise<void> {
  return transaction(async (db) => {
    if (!db.discountCodes) db.discountCodes = [...seedDiscountCodes];
    const upper = codeStr.toUpperCase();
    const idx = db.discountCodes.findIndex(
      (c) => c.code.toUpperCase() === upper,
    );
    if (idx >= 0) {
      const current = db.discountCodes[idx];
      const usedBy = new Set(current.usedByUserIds ?? []);
      usedBy.add(userId);
      db.discountCodes[idx] = {
        ...current,
        currentUses: current.currentUses + 1,
        usedByUserIds: Array.from(usedBy),
      };
    } else {
      const seed = seedDiscountCodes.find(
        (c) => c.code.toUpperCase() === upper,
      );
      if (seed) {
        const usedBy = new Set(seed.usedByUserIds ?? []);
        usedBy.add(userId);
        db.discountCodes.push({
          ...seed,
          currentUses: seed.currentUses + 1,
          usedByUserIds: Array.from(usedBy),
        });
      }
    }
  });
}

export async function getLoyaltyRules(): Promise<LoyaltyRule[]> {
  const db = await readDb();
  const all = [...(db.loyaltyRules ?? []), ...seedLoyaltyRules];
  const map = new Map<number, LoyaltyRule>();
  for (const r of all) if (!map.has(r.id)) map.set(r.id, r);
  for (const r of db.loyaltyRules ?? []) map.set(r.id, r);
  return Array.from(map.values());
}

export function createLoyaltyRule(
  data: Omit<LoyaltyRule, "id" | "createdAt">,
): Promise<LoyaltyRule> {
  return transaction(async (db) => {
    if (!db.loyaltyRules) db.loyaltyRules = [...seedLoyaltyRules];
    const nextId =
      [...db.loyaltyRules, ...seedLoyaltyRules].reduce(
        (m, r) => Math.max(m, r.id),
        0,
      ) + 1;
    const created: LoyaltyRule = {
      ...data,
      id: nextId,
      createdAt: new Date().toISOString(),
    };
    db.loyaltyRules.push(created);
    return created;
  });
}

export function updateLoyaltyRule(
  id: number,
  patch: Partial<LoyaltyRule>,
): Promise<LoyaltyRule> {
  return transaction(async (db) => {
    if (!db.loyaltyRules) db.loyaltyRules = [...seedLoyaltyRules];
    const idx = db.loyaltyRules.findIndex((r) => r.id === id);
    if (idx < 0) {
      const seed = seedLoyaltyRules.find((r) => r.id === id);
      if (!seed) throw new Error("Regla de fidelidad no encontrada");
      const copy = { ...seed, ...patch };
      db.loyaltyRules.push(copy);
      return copy;
    }
    db.loyaltyRules[idx] = { ...db.loyaltyRules[idx], ...patch };
    return db.loyaltyRules[idx];
  });
}

export function deleteLoyaltyRule(id: number): Promise<boolean> {
  return transaction(async (db) => {
    if (!db.loyaltyRules) db.loyaltyRules = [...seedLoyaltyRules];
    const initialLen = db.loyaltyRules.length;
    db.loyaltyRules = db.loyaltyRules.filter((r) => r.id !== id);
    return db.loyaltyRules.length < initialLen;
  });
}

export async function evaluateAndTriggerLoyaltyRewards(
  userId: number,
): Promise<DiscountCode[]> {
  const db = await readDb();
  const allUsers = [...db.users, ...seedUsers];
  const user = allUsers.find((u) => u.id === userId);
  if (!user) return [];

  if (
    user.loyaltyCooldownUntil &&
    new Date(user.loyaltyCooldownUntil).getTime() > Date.now()
  ) {
    return [];
  }

  const userRequests = await requestsFor(userId);
  const deliveredRequests = userRequests.filter(
    (r) => effectiveStatus(r) === "delivered",
  );
  const deliveredCount = deliveredRequests.length;
  const totalSpent = deliveredRequests.reduce(
    (sum, r) => sum + (r.total ?? 0),
    0,
  );

  const rules = (await getLoyaltyRules()).filter((r) => r.isActive);
  const awardedIds = new Set<number>(user.awardedLoyaltyRuleIds ?? []);
  const newlyCreated: DiscountCode[] = [];

  for (const rule of rules) {
    if (awardedIds.has(rule.id)) continue;

    const qualified =
      (rule.triggerType === "orders_count" &&
        deliveredCount >= rule.threshold) ||
      (rule.triggerType === "total_spent" && totalSpent >= rule.threshold);

    if (qualified) {
      const randomHash = crypto
        .randomUUID()
        .split("-")[0]
        .substring(0, 4)
        .toUpperCase();
      const prefix =
        rule.triggerType === "orders_count"
          ? `LOYALTY-ORD${rule.threshold}`
          : "LOYALTY-SPENT";
      const code = `${prefix}-${randomHash}`;
      const expiresAt = new Date(
        Date.now() + rule.validityDays * 24 * 60 * 60 * 1000,
      ).toISOString();

      const newCoupon = await createDiscountCode({
        code,
        type: rule.discountType,
        value: rule.discountValue,
        scope: "individual",
        assignedUserId: userId,
        maxUses: 1,
        currentUses: 0,
        expiresAt,
        isActive: true,
        oncePerUser: true,
        usedByUserIds: [],
        rewardTrigger: rule.triggerType,
        rewardRuleId: rule.id,
      });

      awardedIds.add(rule.id);
      newlyCreated.push(newCoupon);

      await sendEmail({
        to: user.email,
        subject: "¡Beneficio Exclusivo por Lealtad! — Royal Mint Certification",
        react: LoyaltyRewardEmail({
          collectorName: user.name,
          discountCode: code,
          discountLabel: discountLabel(newCoupon),
          expiresAt: expiresAt.slice(0, 10),
        }),
      });
    }
  }

  if (newlyCreated.length > 0) {
    await updateUser(userId, { awardedLoyaltyRuleIds: Array.from(awardedIds) });
  }

  return newlyCreated;
}

export function toggleUserStatus(
  uid: number,
  isActive: boolean,
): Promise<User> {
  return updateUser(uid, { isActive });
}

export async function getAvailableGradedCaseStock(
  now: Date = new Date(),
): Promise<number> {
  const db = await readDb();
  const settings = db.systemSettings ?? seedSystemSettings;
  return calculateAvailableGradedCaseStock(
    settings.acrylicSlabStock,
    settings.stockReservations ?? [],
    now,
  );
}

export function reserveGradedCases(
  quantity: number,
  type: ReservationType = "checkout_15m",
  requestId?: string,
  userId?: number,
): Promise<{ ok: boolean; reservationId?: string; error?: string }> {
  return transaction(async (db) => {
    const now = new Date();
    const settings = db.systemSettings ?? seedSystemSettings;
    const available = calculateAvailableGradedCaseStock(
      settings.acrylicSlabStock,
      settings.stockReservations ?? [],
      now,
    );
    if (quantity > available) {
      return {
        ok: false,
        error: "Capacidad operativa completa para esta fecha",
      };
    }
    const reservationId = `res-${crypto.randomUUID()}`;
    const expiresAt =
      type === "checkout_15m"
        ? new Date(now.getTime() + 15 * 60 * 1000).toISOString()
        : calculateBusinessHoursExpiration(now, 48).toISOString();

    const reservations = settings.stockReservations ?? [];
    reservations.push({
      id: reservationId,
      type,
      requestId,
      userId,
      quantity,
      createdAt: now.toISOString(),
      expiresAt,
    });
    db.systemSettings = {
      ...settings,
      stockReservations: reservations,
    };
    return { ok: true, reservationId };
  });
}

export function confirmGradedCaseReservation(
  reservationId: string,
  quantity: number,
): Promise<boolean> {
  return transaction(async (db) => {
    const settings = db.systemSettings ?? seedSystemSettings;
    const reservations = settings.stockReservations ?? [];
    const idx = reservations.findIndex((r) => r.id === reservationId);
    if (idx >= 0) {
      reservations.splice(idx, 1);
    }
    db.systemSettings = {
      ...settings,
      acrylicSlabStock: Math.max(0, settings.acrylicSlabStock - quantity),
      stockReservations: reservations,
    };
    return true;
  });
}

export function releaseGradedCaseReservation(
  reservationId: string,
): Promise<void> {
  return transaction(async (db) => {
    const settings = db.systemSettings ?? seedSystemSettings;
    const reservations = (settings.stockReservations ?? []).filter(
      (r) => r.id !== reservationId,
    );
    db.systemSettings = {
      ...settings,
      stockReservations: reservations,
    };
  });
}

export function deductGradedCasesImmediately(
  quantity: number,
): Promise<{ ok: boolean; error?: string }> {
  return transaction(async (db) => {
    const now = new Date();
    const settings = db.systemSettings ?? seedSystemSettings;
    const available = calculateAvailableGradedCaseStock(
      settings.acrylicSlabStock,
      settings.stockReservations ?? [],
      now,
    );
    if (quantity > available) {
      return {
        ok: false,
        error: "Capacidad operativa completa para esta fecha",
      };
    }
    db.systemSettings = {
      ...settings,
      acrylicSlabStock: Math.max(0, settings.acrylicSlabStock - quantity),
    };
    return { ok: true };
  });
}

export function restoreGradedCases(quantity: number): Promise<void> {
  return transaction(async (db) => {
    const settings = db.systemSettings ?? seedSystemSettings;
    db.systemSettings = {
      ...settings,
      acrylicSlabStock: settings.acrylicSlabStock + quantity,
    };
  });
}

export function cancelRequestAndReleaseStock(
  requestId: string,
  reason?: string,
): Promise<GradingRequest | undefined> {
  return transaction(async (db) => {
    const normalized = requestId.replace(/^req-/, "");
    const candidates = [requestId, `req-${normalized}`];
    const idx = db.requests.findIndex((r) => candidates.includes(r.id));
    if (idx >= 0) {
      const current = db.requests[idx];
      const updated: GradingRequest = {
        ...current,
        status: "cancelled",
        clientInfo: current.clientInfo
          ? {
              ...current.clientInfo,
              notes: reason ?? current.clientInfo.notes,
            }
          : undefined,
      };
      db.requests[idx] = updated;

      const settings = db.systemSettings ?? seedSystemSettings;
      const reservations = settings.stockReservations ?? [];
      const resIdx = reservations.findIndex(
        (r) =>
          candidates.includes(r.requestId ?? "") || candidates.includes(r.id),
      );
      const cardQty =
        current.items?.reduce((sum, item) => sum + item.quantity, 0) ||
        current.cardEntries?.reduce((sum, item) => sum + item.quantity, 0) ||
        1;

      if (resIdx >= 0) {
        reservations.splice(resIdx, 1);
        db.systemSettings = {
          ...settings,
          stockReservations: reservations,
        };
      } else if (current.status === "paid") {
        db.systemSettings = {
          ...settings,
          acrylicSlabStock: settings.acrylicSlabStock + cardQty,
        };
      }
      return updated;
    }
    return undefined;
  });
}

export function cleanupExpiredReservations(
  now: Date = new Date(),
): Promise<number> {
  return transaction(async (db) => {
    const settings = db.systemSettings ?? seedSystemSettings;
    const reservations = settings.stockReservations ?? [];
    let cleaned = 0;
    const active: StockReservation[] = [];

    for (const res of reservations) {
      if (new Date(res.expiresAt).getTime() <= now.getTime()) {
        cleaned += 1;
        if (res.type === "transfer_48h" && res.requestId) {
          const reqIdx = db.requests.findIndex(
            (r) => r.id === res.requestId || r.id === `req-${res.requestId}`,
          );
          if (reqIdx >= 0 && db.requests[reqIdx].status !== "paid") {
            db.requests[reqIdx] = {
              ...db.requests[reqIdx],
              status: "cancelled",
            };
          }
        }
      } else {
        active.push(res);
      }
    }

    if (cleaned > 0) {
      db.systemSettings = {
        ...settings,
        stockReservations: active,
      };
    }
    return cleaned;
  });
}

export function addStockWithAudit(
  unitsToAdd: number,
): Promise<{ newTotal: number; notifiedCount: number }> {
  return transaction(async (db) => {
    if (!Number.isInteger(unitsToAdd) || unitsToAdd <= 0) {
      throw new Error("Cantidad a ingresar inválida");
    }
    const settings = db.systemSettings ?? seedSystemSettings;
    const newTotal = settings.acrylicSlabStock + unitsToAdd;
    const waitlist = settings.stockWaitlist ?? [];
    let notifiedCount = 0;
    const nowIso = new Date().toISOString();

    for (const entry of waitlist) {
      if (!entry.notifiedAt) {
        entry.notifiedAt = nowIso;
        notifiedCount += 1;
        await sendEmail({
          to: entry.email,
          subject: "¡Nuevos cupos habilitados! — Royal Mint Certification",
          react: StockAvailableEmail({ recipientEmail: entry.email }),
        });
      }
    }

    db.systemSettings = {
      ...settings,
      acrylicSlabStock: newTotal,
      stockWaitlist: waitlist,
    };
    return { newTotal, notifiedCount };
  });
}

export function registerStockWaitlist(
  email: string,
  userId?: number,
): Promise<{ ok: boolean; message: string }> {
  return transaction(async (db) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes("@")) {
      return { ok: false, message: "Email inválido" };
    }
    const settings = db.systemSettings ?? seedSystemSettings;
    const waitlist = settings.stockWaitlist ?? [];
    if (
      !waitlist.some((w) => w.email.toLowerCase() === trimmed && !w.notifiedAt)
    ) {
      waitlist.push({
        id: crypto.randomUUID(),
        email: trimmed,
        userId,
        createdAt: new Date().toISOString(),
      });
      db.systemSettings = {
        ...settings,
        stockWaitlist: waitlist,
      };
    }
    return { ok: true, message: "Te avisaremos apenas haya stock disponible" };
  });
}

export async function getPendingTransferOrders(): Promise<GradingRequest[]> {
  const db = await readDb();
  const all = [...db.requests, ...seedRequests];
  const pending = all.filter(
    (r) =>
      r.paymentMethod === "transfer" &&
      r.status !== "paid" &&
      r.status !== "cancelled" &&
      r.status !== "delivered",
  );
  return pending.sort((a, b) => {
    const timeA = a.transferExpiresAt
      ? new Date(a.transferExpiresAt).getTime()
      : 0;
    const timeB = b.transferExpiresAt
      ? new Date(b.transferExpiresAt).getTime()
      : 0;
    return timeA - timeB;
  });
}

export async function hasActivePendingTransfer(
  userId: number,
): Promise<boolean> {
  const db = await readDb();
  const all = [...db.requests, ...seedRequests];
  return all.some(
    (r) =>
      r.userId === userId &&
      r.paymentMethod === "transfer" &&
      r.status !== "paid" &&
      r.status !== "completed" &&
      r.status !== "delivered" &&
      r.status !== "cancelled" &&
      r.status !== "refunded" &&
      r.status !== "returned" &&
      r.status !== "authentication_failed",
  );
}

export function clientCancelPendingRequest(
  requestId: string,
  userId: number,
): Promise<boolean> {
  return transaction(async (db) => {
    const normalized = requestId.replace(/^req-/, "");
    const candidates = [requestId, `req-${normalized}`];
    const idx = db.requests.findIndex(
      (r) => candidates.includes(r.id) && r.userId === userId,
    );
    if (idx < 0) return false;

    const current = db.requests[idx];
    if (
      current.status === "paid" ||
      current.status === "completed" ||
      current.status === "delivered" ||
      current.status === "cancelled" ||
      current.status === "refunded"
    ) {
      return false;
    }

    db.requests[idx] = {
      ...current,
      status: "cancelled",
      clientInfo: current.clientInfo
        ? {
            ...current.clientInfo,
            notes: "Cancelada por el cliente",
          }
        : undefined,
    };

    const settings = db.systemSettings ?? seedSystemSettings;
    const reservations = settings.stockReservations ?? [];
    const resIdx = reservations.findIndex(
      (r) =>
        candidates.includes(r.requestId ?? "") || candidates.includes(r.id),
    );
    if (resIdx >= 0) {
      reservations.splice(resIdx, 1);
      db.systemSettings = {
        ...settings,
        stockReservations: reservations,
      };
    }
    return true;
  });
}

export function clientRequestRefund(
  requestId: string,
  userId: number,
  now: Date = new Date(),
): Promise<{ ok: boolean; message: string }> {
  return transaction(async (db) => {
    const normalized = requestId.replace(/^req-/, "");
    const candidates = [requestId, `req-${normalized}`];
    const idx = db.requests.findIndex(
      (r) => candidates.includes(r.id) && r.userId === userId,
    );
    if (idx < 0) {
      return { ok: false, message: "No se encontró la solicitud" };
    }

    const current = db.requests[idx];
    if (current.status !== "paid") {
      return {
        ok: false,
        message:
          "Solo las órdenes con pago verificado pueden solicitar reembolso.",
      };
    }

    const elapsedMs = now.getTime() - new Date(current.createdAt).getTime();
    const fortyEightHoursMs = 48 * 60 * 60 * 1000;
    if (elapsedMs > fortyEightHoursMs) {
      return {
        ok: false,
        message:
          "El plazo de reembolso automático previo al despacho expiró (máximo 48 horas posteriores al pago).",
      };
    }

    const cardQty =
      current.items?.reduce((sum, item) => sum + item.quantity, 0) ||
      current.cardEntries?.reduce((sum, item) => sum + item.quantity, 0) ||
      1;

    db.requests[idx] = {
      ...current,
      status: "refunded",
      refundedAt: now.toISOString(),
      refundAmount: current.total,
    };

    const paymentEntry: Payment = {
      id: crypto.randomUUID(),
      requestId: current.id,
      method: current.paymentMethod ?? "transfer",
      amount: -current.total,
      status: "refunded",
      date: now.toISOString().slice(0, 10),
    };
    db.payments.push(paymentEntry);

    const settings = db.systemSettings ?? seedSystemSettings;
    db.systemSettings = {
      ...settings,
      acrylicSlabStock: settings.acrylicSlabStock + cardQty,
    };

    return {
      ok: true,
      message:
        "Cancelación y reembolso procesados exitosamente. Graded cases reincorporados al inventario.",
    };
  });
}

export function requestAccountDeletion(
  userId: number,
  now: Date = new Date(),
): Promise<string> {
  return transaction(async (db) => {
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx < 0) throw new Error("Usuario no encontrado");

    const requestedAt = now.toISOString();
    db.users[idx] = {
      ...db.users[idx],
      deletionRequestedAt: requestedAt,
    };
    return requestedAt;
  });
}

export function checkAndProcessAccountDeletion(
  user: User,
  now: Date = new Date(),
): Promise<{ deleted: boolean; restored: boolean }> {
  if (!user.deletionRequestedAt) {
    return Promise.resolve({ deleted: false, restored: false });
  }

  return transaction(async (db) => {
    const idx = db.users.findIndex((u) => u.id === user.id);
    if (idx < 0) return { deleted: false, restored: false };

    const requestedTime = new Date(user.deletionRequestedAt!).getTime();
    const diffMs = now.getTime() - requestedTime;
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    if (diffMs <= thirtyDaysMs) {
      const rest = { ...db.users[idx] };
      delete rest.deletionRequestedAt;
      db.users[idx] = rest;
      return { deleted: false, restored: true };
    }

    db.users[idx] = {
      ...db.users[idx],
      name: "Usuario",
      lastName: "Anonimizado",
      email: `deleted-user-${user.id}@anonymized.${SITE_DOMAIN}`,
      passwordHash: undefined,
      phone: undefined,
      dni: undefined,
      country: undefined,
      isActive: false,
      twoFactorEnabled: false,
      twoFactorSecret: undefined,
    };

    db.addresses = db.addresses.filter((a) => a.userId !== user.id);

    return { deleted: true, restored: false };
  });
}

export function purgeExpiredAccounts(
  now: Date = new Date(),
): Promise<{ purgedCount: number; userIds: number[] }> {
  return transaction(async (db) => {
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const purgedIds: number[] = [];

    for (let i = 0; i < db.users.length; i++) {
      const user = db.users[i];
      if (!user.deletionRequestedAt) continue;

      const requestedTime = new Date(user.deletionRequestedAt).getTime();
      const diffMs = now.getTime() - requestedTime;

      if (diffMs > thirtyDaysMs) {
        const previousEmail = user.email;
        const previousPhone = user.phone;

        db.users[i] = {
          ...db.users[i],
          name: "Usuario",
          lastName: "Anonimizado",
          email: `deleted-user-${user.id}@anonymized.${SITE_DOMAIN}`,
          passwordHash: undefined,
          phone: undefined,
          dni: undefined,
          country: undefined,
          isActive: false,
          twoFactorEnabled: false,
          twoFactorSecret: undefined,
        };

        db.addresses = db.addresses.filter((a) => a.userId !== user.id);

        for (let j = 0; j < db.requests.length; j++) {
          const req = db.requests[j];
          if (
            req.userId === user.id ||
            (req.clientInfo &&
              ((previousEmail && req.clientInfo.email === previousEmail) ||
                (previousPhone && req.clientInfo.phone === previousPhone)))
          ) {
            if (req.clientInfo) {
              db.requests[j] = {
                ...req,
                clientInfo: {
                  name: "Usuario",
                  email: `deleted-user-${user.id}@anonymized.${SITE_DOMAIN}`,
                  phone: "[Anonimizado]",
                  address: "[Anonimizado]",
                  channel: req.clientInfo.channel,
                  notes: undefined,
                  instagram: undefined,
                },
              };
            }
          }
        }

        purgedIds.push(user.id);
      }
    }

    return { purgedCount: purgedIds.length, userIds: purgedIds };
  });
}

export async function exportUserData(
  userId: number,
): Promise<Record<string, unknown> | null> {
  const user = await getUser(userId);
  if (!user) return null;

  const db = await readDb();
  const addresses = [
    ...db.addresses.filter((a) => a.userId === userId),
    ...seedAddresses.filter(
      (a) => a.userId === userId && !db.addresses.some((d) => d.id === a.id),
    ),
  ];

  const userRequests = await requestsFor(userId);
  const requestIds = new Set(userRequests.map((r) => r.id));

  const reports = [
    ...gradingReportsSeed.filter((r) => requestIds.has(r.requestId)),
  ];

  const safeProfile = {
    id: user.id,
    name: user.name,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone ?? null,
    dni: user.dni ?? null,
    country: user.country ?? null,
    birthDate: user.birthDate ?? null,
    role: user.role,
    registeredAt: user.registeredAt,
    emailNotifications: user.emailNotifications ?? true,
    twoFactorEnabled: user.twoFactorEnabled ?? false,
    privacyPolicyVersion: user.privacyPolicyVersion ?? "2026.1",
    privacyAcceptedAt: user.privacyAcceptedAt ?? user.registeredAt,
  };

  const safeAddresses = addresses.map((a) => ({
    id: a.id,
    country: a.country,
    region: a.region,
    city: a.city,
    postalCode: a.postalCode,
    street: a.street,
    isPrimary: a.isPrimary,
  }));

  const safeRequests = userRequests.map((r) => ({
    id: r.id,
    createdAt: r.createdAt,
    status: r.status,
    serviceId: r.serviceId,
    paymentMethod: r.paymentMethod,
    trackingNumber: r.trackingNumber,
    cardsCount: r.items.reduce((sum, it) => sum + it.quantity, 0),
    items: r.items,
    addressId: r.addressId,
  }));

  const safeCollection = reports.map((rep) => {
    const cert = seedCertificates.find((c) => c.reportId === rep.id);
    const card = catalogCards.find((c) => c.id === rep.cardId);
    const set = card ? catalogSets.find((s) => s.id === card.setId) : undefined;
    const game = set
      ? catalogGames.find((g) => g.id === set.gameId)
      : undefined;

    return {
      certificateNumber: cert ? cert.number : null,
      cardId: rep.cardId,
      game: game ? game.name : null,
      setName: set ? set.name : null,
      cardName: card ? card.name : null,
      cardNumber: card ? card.number : null,
      rarity: card ? card.rarity : null,
      grade: rep.grade,
      letter: rep.letter,
      gradeName: rep.gradeName,
      rScore: rep.zScore,
      subgrades: rep.subgrades,
      crownLabel: rep.crownLabel ?? null,
      anomalyCode: rep.anomalyCode ?? null,
      gradedAt: rep.gradedAt,
    };
  });

  return {
    complianceStandard: "GDPR-Article-20-Data-Portability",
    legislation: "EU-GDPR / Argentina-Ley-25.326",
    exportedAt: new Date().toISOString(),
    organization: "Royal Mint Certification",
    user: safeProfile,
    addresses: safeAddresses,
    requests: safeRequests,
    collection: safeCollection,
  };
}

export function recordRejectedTransfer(
  userId: number,
  now: Date = new Date(),
): Promise<void> {
  return transaction(async (db) => {
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx < 0) return;

    const count = (db.users[idx].rejectedTransfersCount ?? 0) + 1;
    const updates: Partial<User> = {
      rejectedTransfersCount: count,
    };

    if (count >= 3) {
      updates.loyaltyCooldownUntil = new Date(
        now.getTime() + 7 * 24 * 60 * 60 * 1000,
      ).toISOString();
    }

    db.users[idx] = {
      ...db.users[idx],
      ...updates,
    };
  });
}

export const registeredUsers = seedUsers;

export async function getContactThreads(
  userId?: number,
): Promise<ContactThread[]> {
  const db = await readDb();
  const dbThreads = db.contactThreads ?? [];
  const all = [
    ...dbThreads,
    ...seedContactThreads.filter((s) => !dbThreads.some((d) => d.id === s.id)),
  ];
  const filtered =
    userId !== undefined ? all.filter((t) => t.userId === userId) : all;
  return filtered.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getContactThreadById(
  id: string,
  userId?: number,
): Promise<ContactThread | null> {
  const threads = await getContactThreads();
  const found = threads.find((t) => t.id === id);
  if (!found) return null;
  if (userId !== undefined && found.userId !== userId) {
    return null;
  }
  return found;
}

export function createContactThread(data: {
  userId?: number;
  name: string;
  email: string;
  topic: ContactTopic;
  subject: string;
  message: string;
}): Promise<ContactThread> {
  return transaction(async (db) => {
    if (!db.contactThreads) {
      db.contactThreads = [...seedContactThreads];
    }
    const now = new Date().toISOString();
    const threadId = `ct-${Date.now().toString(36)}${crypto.randomUUID().split("-")[0].substring(0, 4)}`;
    const messageId = `cm-${Date.now().toString(36)}${crypto.randomUUID().split("-")[0].substring(0, 4)}`;

    const initialMessage: ContactMessage = {
      id: messageId,
      senderRole: data.userId ? "client" : "guest",
      senderName: data.name,
      content: data.message,
      createdAt: now,
    };

    const newThread: ContactThread = {
      id: threadId,
      userId: data.userId,
      name: data.name,
      email: data.email,
      topic: data.topic,
      subject: data.subject,
      status: "pending",
      messages: [initialMessage],
      createdAt: now,
      updatedAt: now,
    };

    db.contactThreads.unshift(newThread);
    return newThread;
  });
}

export function replyToContactThread(
  threadId: string,
  sender: { role: "client" | "admin"; name: string; userId?: number },
  content: string,
): Promise<ContactThread | null> {
  return transaction(async (db) => {
    if (!db.contactThreads) {
      db.contactThreads = [...seedContactThreads];
    }
    const idx = db.contactThreads.findIndex((t) => t.id === threadId);
    if (idx < 0) return null;

    const thread = db.contactThreads[idx];
    if (
      sender.role === "client" &&
      sender.userId !== undefined &&
      thread.userId !== sender.userId
    ) {
      return null;
    }
    if (thread.status === "closed") {
      return null;
    }

    const now = new Date().toISOString();
    const messageId = `cm-${Date.now().toString(36)}${crypto.randomUUID().split("-")[0].substring(0, 4)}`;

    const newMessage: ContactMessage = {
      id: messageId,
      senderRole: sender.role,
      senderName: sender.name,
      content,
      createdAt: now,
    };

    const nextStatus: ContactThreadStatus =
      sender.role === "admin" ? "resolved" : "in_progress";

    const updatedThread: ContactThread = {
      ...thread,
      status: nextStatus,
      updatedAt: now,
      messages: [...thread.messages, newMessage],
    };

    db.contactThreads[idx] = updatedThread;
    return updatedThread;
  });
}

export function updateContactThreadStatus(
  threadId: string,
  status: ContactThreadStatus,
  adminNotes?: string,
): Promise<ContactThread | null> {
  return transaction(async (db) => {
    if (!db.contactThreads) {
      db.contactThreads = [...seedContactThreads];
    }
    const idx = db.contactThreads.findIndex((t) => t.id === threadId);
    if (idx < 0) return null;

    const thread = db.contactThreads[idx];
    const now = new Date().toISOString();
    const updatedThread: ContactThread = {
      ...thread,
      status,
      adminNotes: adminNotes !== undefined ? adminNotes : thread.adminNotes,
      updatedAt: now,
    };

    db.contactThreads[idx] = updatedThread;
    return updatedThread;
  });
}

export async function getErrorReports(): Promise<ErrorReport[]> {
  const db = await readDb();
  const dbReports = db.errorReports ?? [];
  const all = [
    ...dbReports,
    ...seedErrorReports.filter((s) => !dbReports.some((d) => d.id === s.id)),
  ];
  return all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function createErrorReport(data: {
  traceId: string;
  email: string;
  description: string;
  userId?: number;
  originUrl?: string;
  userAgent?: string;
}): Promise<ErrorReport> {
  return transaction(async (db) => {
    if (!db.errorReports) {
      db.errorReports = [...seedErrorReports];
    }
    const now = new Date().toISOString();
    const reportId = `err-${Date.now().toString(36)}${crypto.randomUUID().split("-")[0].substring(0, 4)}`;

    const newReport: ErrorReport = {
      id: reportId,
      traceId: data.traceId,
      userId: data.userId,
      email: data.email,
      description: data.description,
      originUrl: data.originUrl,
      userAgent: data.userAgent,
      status: "open",
      createdAt: now,
      updatedAt: now,
    };

    db.errorReports.unshift(newReport);
    return newReport;
  });
}

export function updateErrorReportStatus(
  reportId: string,
  status: ErrorReportStatus,
  adminNotes?: string,
): Promise<ErrorReport | null> {
  return transaction(async (db) => {
    if (!db.errorReports) {
      db.errorReports = [...seedErrorReports];
    }
    const idx = db.errorReports.findIndex((r) => r.id === reportId);
    if (idx < 0) return null;

    const report = db.errorReports[idx];
    const now = new Date().toISOString();
    const updatedReport: ErrorReport = {
      ...report,
      status,
      adminNotes: adminNotes !== undefined ? adminNotes : report.adminNotes,
      updatedAt: now,
    };

    db.errorReports[idx] = updatedReport;
    return updatedReport;
  });
}

const INCIDENT_SECRET =
  process.env.ROYAL_AUTH_SECRET ?? "dev-only-secret-mock-no-produccion";

async function generateIncidentSignature(id: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(INCIDENT_SECRET + "-incident-trace"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(id));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}

export function registerIncidentTrace(seed?: string): Promise<string> {
  return transaction(async (db) => {
    if (!db.activeIncidentTraces) {
      db.activeIncidentTraces = [];
    }
    const entropyBytes = new Uint8Array(4);
    crypto.getRandomValues(entropyBytes);
    const entropyHex = Array.from(entropyBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const seedSlice = (seed ?? "")
      .replace(/[^0-9a-fA-F]/g, "")
      .slice(0, 4)
      .toLowerCase();
    const timestampHex = (Date.now() & 0xffffffff)
      .toString(16)
      .padStart(8, "0");
    const payload = `${timestampHex}${seedSlice}${entropyHex}`
      .slice(0, 16)
      .padEnd(16, "0")
      .toLowerCase();
    const signature = await generateIncidentSignature(payload);
    const traceId = `${payload}${signature}`.toLowerCase();
    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + 24 * 60 * 60 * 1000,
    ).toISOString();

    db.activeIncidentTraces = db.activeIncidentTraces.filter(
      (t) => new Date(t.expiresAt).getTime() > now.getTime(),
    );

    db.activeIncidentTraces.push({
      traceId,
      signature,
      createdAt: now.toISOString(),
      expiresAt,
    });

    return traceId;
  });
}

export async function verifyIncidentTrace(traceId: string): Promise<boolean> {
  if (!traceId || typeof traceId !== "string") return false;

  if (traceId.startsWith("TRC-") || traceId.startsWith("AUDIT-TRACE-")) {
    return true;
  }

  if (traceId.includes(".")) {
    const [id, signature] = traceId.split(".");
    if (id && signature) {
      const expectedSignature = await generateIncidentSignature(id);
      if (expectedSignature === signature) return true;
    }
    return false;
  }

  const normalized = traceId.toLowerCase().trim();
  if (normalized.length === 32 && /^[0-9a-f]{32}$/.test(normalized)) {
    const payload = normalized.slice(0, 16);
    const signature = normalized.slice(16);
    const expectedSignature = await generateIncidentSignature(payload);
    if (expectedSignature !== signature) return false;

    const db = await readDb();
    const traces = db.activeIncidentTraces ?? [];
    const found = traces.find((t) => t.traceId.toLowerCase() === normalized);
    if (!found) return false;

    const isExpired = new Date(found.expiresAt).getTime() <= Date.now();
    return !isExpired;
  }

  return false;
}
