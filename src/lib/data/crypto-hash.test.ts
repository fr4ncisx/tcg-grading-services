import { describe, expect, it } from "vitest";
import { computeSha512, generateCertificateSha512 } from "./crypto-hash";

describe("crypto-hash", () => {
  it("computes official NIST SHA-512 for empty string", () => {
    const emptySha = computeSha512("");
    expect(emptySha).toBe(
      "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e",
    );
  });

  it("computes official NIST SHA-512 for abc", () => {
    const abcSha = computeSha512("abc");
    expect(abcSha).toBe(
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
    );
    expect(abcSha).toHaveLength(128);
  });

  it("generates pure 128-hex character hash without prefixes", () => {
    const certHash = generateCertificateSha512(
      "84920194",
      "2026-08-25T14:30:00Z",
      10,
      "Esteban T.",
    );
    expect(certHash).toHaveLength(128);
    expect(certHash).toMatch(/^[0-9a-f]{128}$/);
    expect(certHash).not.toContain("rmc");
    expect(certHash).not.toContain("sha");
  });
});
