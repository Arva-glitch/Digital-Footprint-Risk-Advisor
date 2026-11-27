// Shared colour / label helpers for risk levels and severities.
export const levelColor = (score) => {
  if (score <= 20) return '#22c55e';
  if (score <= 40) return '#84cc16';
  if (score <= 60) return '#eab308';
  if (score <= 80) return '#f97316';
  return '#ef4444';
};

export const SEVERITY = {
  Critical: { color: '#ef4444', cls: 'bg-red-500/15 text-red-300 ring-1 ring-red-500/30' },
  High: { color: '#f97316', cls: 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30' },
  Medium: { color: '#eab308', cls: 'bg-yellow-500/15 text-yellow-200 ring-1 ring-yellow-500/30' },
  Low: { color: '#22c55e', cls: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30' },
};

export const CATEGORY_META = {
  social: { color: '#22d3ee' },
  password: { color: '#8b5cf6' },
  privacy: { color: '#3b82f6' },
  activity: { color: '#ec4899' },
  exposure: { color: '#f59e0b' },
};

export const ANSWER_LABEL = { yes: 'Yes', no: 'No', sometimes: 'Sometimes', not_sure: 'Not Sure' };

export const formatDate = (iso, withTime = true) =>
  new Date(iso).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
