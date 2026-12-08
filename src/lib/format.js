// Shared formatting helpers (used by Assistant now, Notices/Tickets in Phase 4)

export const toText = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return v.title || v.name || v.text || v.label || v.url || '';
};

export const contactText = (v) => {
  if (!v) return '';
  if (typeof v === 'string') return v;
  return Object.values(v).filter((x) => typeof x === 'string').join(' · ');
};

export const extractPhone = (text) => {
  if (typeof text !== 'string') return null;
  const m = text.match(/\+?\d[\d\s-]{7,}\d/);
  return m ? m[0].trim() : null;
};

export const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Whole days from today until `value` (negative = past, null = invalid/empty)
export const daysUntil = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - startOfToday.getTime()) / 86400000);
};
