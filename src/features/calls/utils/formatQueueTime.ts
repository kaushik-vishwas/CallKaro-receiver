export function formatMissedAgo(createdAt?: string): string {
  if (!createdAt) {
    return 'Just now';
  }
  const ms = Date.now() - new Date(createdAt).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 1) {
    return 'Just now';
  }
  if (mins === 1) {
    return '1 Minute ago';
  }
  if (mins < 60) {
    return `${mins} Minutes ago`;
  }
  const hours = Math.floor(mins / 60);
  if (hours === 1) {
    return '1 Hour ago';
  }
  if (hours < 24) {
    return `${hours} Hours ago`;
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? '1 Day ago' : `${days} Days ago`;
}
