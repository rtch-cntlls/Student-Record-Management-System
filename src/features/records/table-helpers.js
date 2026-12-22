export const PAGE_SIZE = 10;

export function getInitials(fullName, fallback = 'SR') {
  if (!fullName) return fallback;
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const BADGE_CLASSES = {
  'First Release': 'bg-success text-white border border-success-subtle',
  'Second Release': 'bg-info text-dark border border-info-subtle',
  'Re-released': 'bg-info text-dark border border-info-subtle',
  Verified: 'bg-primary text-white border border-primary-subtle',
  Archived: 'bg-secondary text-white border border-secondary-subtle',
  Pending: 'bg-warning text-dark border border-warning-subtle',
};

export function getStatusBadgeClass(status, fallback = 'Pending') {
  const key = status || fallback;
  return (
    BADGE_CLASSES[key] ||
    BADGE_CLASSES[fallback] ||
    'bg-warning text-dark border border-warning-subtle'
  );
}

export function getStageBadgeClass(actionType) {
  return getStatusBadgeClass(actionType, 'Pending');
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function formatTime(value, options = {}) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    ...options,
  }).format(date);
}

export function formatDateTime(value) {
  const date = formatDate(value);
  if (date === '—') return '—';
  const time = formatTime(value);
  return time ? `${date} · ${time}` : date;
}

export function buildPaginationItems(totalPages, safePage) {
  const total = Math.max(1, Number(totalPages) || 1);
  const current = Math.min(Math.max(1, Number(safePage) || 1), total);

  return Array.from({ length: total }, (_, idx) => idx + 1)
    .filter((num) => {
      if (total <= 7) return true;
      return num === 1 || num === total || Math.abs(num - current) <= 1;
    })
    .reduce((acc, num, i, arr) => {
      if (i > 0 && num - arr[i - 1] > 1) {
        acc.push(`gap-${arr[i - 1]}`);
      }
      acc.push(num);
      return acc;
    }, []);
}

export function buildSyOptions(rows, getSy = (r) => r?.sy_graduated) {
  const years = [
    ...new Set(rows.map((row) => getSy(row)).filter(Boolean)),
  ]
    .sort()
    .reverse();

  return [
    { value: 'All', label: 'All' },
    ...years.map((sy) => ({ value: sy, label: sy })),
  ];
}

export function paginateItems(items, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    totalPages,
    safePage,
    pageItems: items.slice(start, start + pageSize),
  };
}
