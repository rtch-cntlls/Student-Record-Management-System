export const PAGE_SIZE = 10;

export function getInitials(fullName) {
  if (!fullName) return 'SR';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'First Release':
      return 'bg-success text-white border border-success-subtle';
    case 'Second Release':
      return 'bg-info text-dark border border-info-subtle';
    case 'Verified':
      return 'bg-primary text-white border border-primary-subtle';
    case 'Archived':
      return 'bg-secondary text-white border border-secondary-subtle';
    default:
      return 'bg-warning text-dark border border-warning-subtle';
  }
}

export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function buildPaginationItems(totalPages, safePage) {
  return Array.from({ length: totalPages }, (_, idx) => idx + 1)
    .filter((num) => {
      if (totalPages <= 7) return true;
      return num === 1 || num === totalPages || Math.abs(num - safePage) <= 1;
    })
    .reduce((acc, num, i, arr) => {
      if (i > 0 && num - arr[i - 1] > 1) {
        acc.push(`gap-${arr[i - 1]}`);
      }
      acc.push(num);
      return acc;
    }, []);
}
