export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatDateShort(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}
