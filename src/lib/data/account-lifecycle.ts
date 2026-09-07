export function calculateAccountDeletionStatus(
  deletionRequestedAt: string,
  now: Date = new Date(),
): {
  isWithinGracePeriod: boolean;
  isExpired: boolean;
  daysRemaining: number;
  deadline: Date;
} {
  const requestedTime = new Date(deletionRequestedAt).getTime();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const deadline = new Date(requestedTime + thirtyDaysMs);
  const diffMs = now.getTime() - requestedTime;

  const isWithinGracePeriod = diffMs <= thirtyDaysMs;
  const isExpired = diffMs > thirtyDaysMs;
  const remainingMs = Math.max(0, thirtyDaysMs - diffMs);
  const daysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));

  return {
    isWithinGracePeriod,
    isExpired,
    daysRemaining,
    deadline,
  };
}

export function canRefundOrder(
  status: string,
  createdAt: string,
  now: Date = new Date(),
): boolean {
  if (status !== "paid") return false;
  const elapsedMs = now.getTime() - new Date(createdAt).getTime();
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  return elapsedMs <= fortyEightHoursMs;
}

export function shouldApplyCooldown(rejectedTransfersCount: number): boolean {
  return rejectedTransfersCount >= 3;
}

export function calculateCooldownExpiration(
  fromDate: Date = new Date(),
): string {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return new Date(fromDate.getTime() + sevenDaysMs).toISOString();
}
