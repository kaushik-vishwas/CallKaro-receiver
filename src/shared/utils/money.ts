/** Purchase / ledger rate: 2500 coins = ₹100 → 1 coin = ₹0.04 */
export const COINS_PER_100_INR = 2500;

export function inrToCoins(amountInr: number): number {
  return Math.round((Number(amountInr) || 0) * (COINS_PER_100_INR / 100));
}

export function coinsToInr(coins: number): number {
  return Math.round(((Number(coins) || 0) * 100) / COINS_PER_100_INR * 100) / 100;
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
