import type {CallSession} from '../types/videoCalling.types';

/** Matches backend defaults: RECEIVER_COINS_PER_VIDEO_MINUTE / COINS_PER_100_INR */
const RECEIVER_COINS_PER_MINUTE = 800;
const COINS_PER_100_INR = 2500;
/** Receiver keeps 40% of gross INR; agent 20% / admin 40%. */
const RECEIVER_INR_SHARE = 0.4;

export function receiverInrPerMinute(): number {
  return (
    ((RECEIVER_COINS_PER_MINUTE * 100) / COINS_PER_100_INR) * RECEIVER_INR_SHARE
  );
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
  const rate = receiverInrPerMinute();
  const billed = Math.max(0, Number(session.billedMinutes) || 0);
  const server = Math.max(0, Number(session.receiverEarningsInr) || 0);
  const minuteCredited = billed * rate;
  const extras = Math.max(0, server - minuteCredited);
  const smooth = (Math.max(0, elapsedSeconds) / 60) * rate;
  const live = smooth + extras;
  return Math.round(live * 100) / 100;
}
