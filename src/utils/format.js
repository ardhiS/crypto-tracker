export function formatPrice(value) {
  if (value === null || value === undefined || Number.isNaN(value))
    return '$0.00';
  if (value >= 1000) {
    return (
      '$' +
      value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }
  return '$' + value.toFixed(2);
}

export function formatLargeNumber(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return '$0.00';
  if (num >= 1_000_000_000_000)
    return '$' + (num / 1_000_000_000_000).toFixed(2) + 'T';
  if (num >= 1_000_000_000) return '$' + (num / 1_000_000_000).toFixed(2) + 'B';
  if (num >= 1_000_000) return '$' + (num / 1_000_000).toFixed(2) + 'M';
  if (num >= 1_000) return '$' + (num / 1_000).toFixed(2) + 'K';
  return '$' + num.toFixed(2);
}

export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
