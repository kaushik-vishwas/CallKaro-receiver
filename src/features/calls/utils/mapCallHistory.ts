import {CallSession} from '@features/video-calling/types/videoCalling.types';
import {CallHistoryItem} from '../constants/callsData';
import {inrToCoins} from '@shared/utils/money';

/** Exact call length, e.g. "4 min 5 sec" or "41 sec". */
export function formatDurationLabel(seconds: number, fallbackMinutes = 0): string {
  const total = Math.max(0, Math.round(Number(seconds) || fallbackMinutes * 60));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins === 0 ? `${secs} sec` : `${mins} min ${secs} sec`;
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatClock(date: Date): string {
  let hours = date.getHours();
  const minutes = pad2(date.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

function formatDayLabel(date: Date): string {
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) {
    return 'Today';
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) {
    return 'Yesterday';
  }
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function isMissed(session: CallSession): boolean {
  const status = String(session.status || '').toLowerCase();
  return (
    status === 'missed' ||
    status === 'rejected' ||
    status === 'busy' ||
    status === 'failed'
  );
}

export function mapCallSessionToHistoryItem(
  session: CallSession,
): CallHistoryItem {
  const when = session.endedAt
    ? new Date(session.endedAt)
    : session.connectedAt
      ? new Date(session.connectedAt)
      : session.startedAt
        ? new Date(session.startedAt)
        : new Date();
  const rawMinutes =
    Number(session.billedMinutes) ||
    Math.ceil(Number(session.durationSeconds || 0) / 60) ||
    0;
  const minutes =
    !isMissed(session) && rawMinutes === 0 && session.durationSeconds > 0
      ? 1
      : rawMinutes;
  // Coins the receiver actually earned on this call (same basis as the wallet).
  const coins = inrToCoins(Number(session.receiverEarningsInr) || 0);
  const missed = isMissed(session);

  return {
    id: session.id,
    name: session.caller?.name || 'Caller',
    // Empty when no photo was uploaded; the list shows a silhouette instead.
    avatarUrl: session.caller?.avatarUrl || '',
    isVip: Boolean(session.caller?.isVip || session.isVipRate),
    coins,
    durationMins: minutes,
    durationLabel: formatDurationLabel(session.durationSeconds, minutes),
    dayLabel: formatDayLabel(when),
    timeLabel: formatClock(when),
    type: missed ? 'missed' : 'video',
  };
}
