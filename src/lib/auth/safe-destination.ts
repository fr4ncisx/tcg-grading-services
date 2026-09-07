const SAFE_DESTINATION_PATTERN = /^\/(?!\/)(?!\\)[\w\-./?=&%]+$/;

export function safeDestination(
  destination: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!destination) return fallback;
  if (destination.includes("\\")) return fallback;
  if (!SAFE_DESTINATION_PATTERN.test(destination)) return fallback;
  return destination;
}
