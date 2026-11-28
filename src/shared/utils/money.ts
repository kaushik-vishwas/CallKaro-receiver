/**
 * Coin ↔ rupee value, set by the admin panel (Call Rates tab) and delivered by
 * the backend on login / session restore (`coinsPerRupee`). Until the first
 * response arrives, the last known value is used.
 */
let coinsPerRupee = 25;

export function setCoinsPerRupee(value: unknown): void {
  const num = Number(value);
  if (Number.isFinite(num) && num > 0) {
    coinsPerRupee = num;
  }
}

export function getCoinsPerRupee(): number {
  return coinsPerRupee;
}

/** Receiver's percent of call and chat rupees (admin Call Rates tab). */
let callReceiverPercent = 40;

export function setCallReceiverPercent(value: unknown): void {
  const num = Number(value);
  if (Number.isFinite(num) && num >= 0 && num <= 100) {
    callReceiverPercent = num;
  }
}

export function getCallReceiverPercent(): number {
  return callReceiverPercent;
}

export function inrToCoins(amountInr: number): number {
  return Math.round((Number(amountInr) || 0) * coinsPerRupee);
}

export function coinsToInr(coins: number): number {
  return Math.round(((Number(coins) || 0) / coinsPerRupee) * 100) / 100;
}

export function formatCoins(amount: number, opts?: {suffix?: boolean}): string {
  const value = Math.round(Number(amount) || 0).toLocaleString('en-IN');
  return opts?.suffix === false ? value : `${value} coins`;
}

export function formatInrAmount(amount: number, decimals = 0): string {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
