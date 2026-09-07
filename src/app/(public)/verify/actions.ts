export function normalizeCertificate(value: string | null | undefined): string {
  return (value ?? "")
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
}

export function isValidCertificateNumber(value: string): boolean {
  return /^\d{8}$/.test(normalizeCertificate(value));
}
