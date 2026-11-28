import type {CallSession} from '../types/videoCalling.types';
import {coinsToInr} from '@shared/utils/money';

/**
 * Receiver's rupees per minute for this call: the coins the backend says the
 * receiver keeps per minute (after the platform split), converted to ₹.
 */
export function receiverInrPerMinute(session: CallSession | null | undefined): number {
  return coinsToInr(Number(session?.receiverCoinsPerMinute) || 0);
}

/**
 * Real-time INR estimate for the in-call earnings pill.
 * Accrues every second at the receiver share rate; gifts/extras from the server
 * are layered on top so the counter stays live between heartbeats.
 */
export function estimateLiveEarningsInr(
  session: CallSession | null | undefined,
  elapsedSeconds: number,
): number {
  if (!session) {
    return 0;
  }
  const rate = receiverInrPerMinute(session);
  const billed = Math.max(0, Number(session.billedMinutes) || 0);
  const server = Math.max(0, Number(session.receiverEarningsInr) || 0);
  const minuteCredited = billed * rate;
  const extras = Math.max(0, server - minuteCredited);
  const smooth = (Math.max(0, elapsedSeconds) / 60) * rate;
  const live = smooth + extras;
  return Math.round(live * 100) / 100;
}
