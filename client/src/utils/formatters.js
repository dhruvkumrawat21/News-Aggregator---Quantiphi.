export function formatRelativeDate(isoDate) {
  if (!isoDate) return 'Recently';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFullDate(isoDate) {
  if (!isoDate) return 'Today';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Today';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const CATEGORY_STYLE_MAP = {
  Technology: 'bg-blue-50 text-blue-700 border-blue-200',
  Business: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Finance: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  World: 'bg-amber-50 text-amber-800 border-amber-200',
  Sports: 'bg-orange-50 text-orange-700 border-orange-200',
  Health: 'bg-rose-50 text-rose-700 border-rose-200',
  Science: 'bg-violet-50 text-violet-700 border-violet-200',
};

export function getCategoryBadgeClass(category) {
  return CATEGORY_STYLE_MAP[category] || 'bg-slate-100 text-slate-700 border-slate-200';
}

const CATEGORY_GRADIENTS = {
  Technology: 'from-blue-600 to-indigo-700',
  Business: 'from-indigo-600 to-slate-800',
  Finance: 'from-emerald-600 to-teal-800',
  World: 'from-amber-600 to-orange-700',
  Sports: 'from-orange-500 to-red-700',
  Health: 'from-rose-500 to-pink-700',
  Science: 'from-violet-600 to-purple-800',
};

export function getCategoryGradient(category) {
  return CATEGORY_GRADIENTS[category] || 'from-slate-700 to-slate-900';
}
