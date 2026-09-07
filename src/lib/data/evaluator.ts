export interface EvaluatorIdentity {
  maskedName: string;
  securityHash: string;
}

const FORBIDDEN_TITLES = [
  "admin",
  "sistema",
  "administrador",
  "perito",
  "técnico pericial",
];

function generateDeterministicHash(seed: string): string {
  let hash1 = 0x811c9dc5;
  let hash2 = 0x55555555;

  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash1 ^= char;
    hash1 = Math.imul(hash1, 0x01000193);
    hash2 ^= char;
    hash2 = Math.imul(hash2, 0x27d4eb2d);
  }

  const hex1 = (hash1 >>> 0).toString(16).padStart(8, "0");
  const hex2 = (hash2 >>> 0).toString(16).padStart(8, "0");
  return `${hex1}${hex2}`;
}

export function formatEvaluatorIdentity(
  rawName?: string | null,
  seedModifier?: string | number,
): EvaluatorIdentity {
  let cleanName = (rawName ?? "").trim();
  const lower = cleanName.toLowerCase();

  const isForbidden = FORBIDDEN_TITLES.some((title) => lower.includes(title));
  if (!cleanName || isForbidden) {
    cleanName = "Santiago Ramos";
  }

  const parts = cleanName.split(/\s+/).filter(Boolean);
  let maskedName = cleanName;

  if (parts.length >= 2) {
    const firstName = parts[0];
    const lastNameInitial = parts[parts.length - 1].charAt(0).toUpperCase();
    maskedName = `${firstName} ${lastNameInitial}.`;
  } else if (parts.length === 1) {
    maskedName = `${parts[0]} R.`;
  }

  const seed = `${maskedName}-${seedModifier ?? "rmc-evaluator"}`;
  const securityHash = generateDeterministicHash(seed);

  return {
    maskedName,
    securityHash,
  };
}
