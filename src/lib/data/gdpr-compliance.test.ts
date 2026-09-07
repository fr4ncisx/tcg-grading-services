import { describe, it, expect } from "vitest";
import {
  registerUser,
  exportUserData,
  requestAccountDeletion,
  purgeExpiredAccounts,
  getUser,
} from "./store";

describe("GDPR and Data Protection Compliance", () => {
  it("persists privacy policy version and consent timestamp upon user registration", async () => {
    const timestamp = Date.now();
    const email = `gdpr-test-${timestamp}@example.com`;
    const user = await registerUser({
      name: "Franco",
      lastName: "Tester",
      email,
      password: "Password123!",
      birthDate: "1990-01-01",
      country: "Argentina",
      phone: "+5491112345678",
      dni: "35123456",
    });

    expect(user.privacyPolicyVersion).toBe("2026.1");
    expect(user.privacyAcceptedAt).toBeDefined();
    expect(new Date(user.privacyAcceptedAt!).getTime()).not.toBeNaN();
  });

  it("exports user data adhering to GDPR Article 20 data portability standards", async () => {
    const exported = await exportUserData(1);
    expect(exported).not.toBeNull();
    expect(exported?.complianceStandard).toBe(
      "GDPR-Article-20-Data-Portability",
    );
    expect(exported?.legislation).toBe("EU-GDPR / Argentina-Ley-25.326");
    expect(exported?.organization).toBe("Royal Mint Certification");

    const userProfile = exported?.user as Record<string, unknown>;
    expect(userProfile).toBeDefined();
    expect(userProfile.id).toBe(1);
    expect(userProfile.passwordHash).toBeUndefined();
    expect(userProfile.twoFactorSecret).toBeUndefined();

    expect(Array.isArray(exported?.addresses)).toBe(true);
    expect(Array.isArray(exported?.requests)).toBe(true);
    expect(Array.isArray(exported?.collection)).toBe(true);
  });

  it("purges and anonymizes expired accounts past 30-day grace period", async () => {
    const timestamp = Date.now();
    const email = `purge-test-${timestamp}@example.com`;
    const user = await registerUser({
      name: "Julian",
      lastName: "Baja",
      email,
      password: "Password123!",
      birthDate: "1992-05-10",
      country: "Argentina",
      phone: "+5491199998888",
      dni: "38999888",
    });

    const thirtyOneDaysAgo = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
    await requestAccountDeletion(user.id, thirtyOneDaysAgo);

    const purgeResult = await purgeExpiredAccounts(new Date());
    expect(purgeResult.userIds).toContain(user.id);

    const anonymized = await getUser(user.id);
    expect(anonymized).toBeDefined();
    expect(anonymized?.name).toBe("Usuario");
    expect(anonymized?.lastName).toBe("Anonimizado");
    expect(anonymized?.dni).toBeUndefined();
    expect(anonymized?.phone).toBeUndefined();
    expect(anonymized?.passwordHash).toBeUndefined();
    expect(anonymized?.isActive).toBe(false);
  });
});
