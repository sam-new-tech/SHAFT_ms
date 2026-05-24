export const STATUS_LABELS = {
  registered: 'Registered',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  issue: 'Issue',
};

export const STATUS_STYLES = {
  registered: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
  in_transit: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
  delivered: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80',
  issue: 'bg-red-50 text-red-800 ring-1 ring-red-200/80',
};

export const STATUS_DOT = {
  registered: 'bg-slate-500',
  in_transit: 'bg-amber-500',
  delivered: 'bg-emerald-500',
  issue: 'bg-red-500',
};

export const TRANSITIONS = {
  registered: ['in_transit', 'issue'],
  in_transit: ['delivered', 'issue'],
  delivered: [],
  issue: ['in_transit', 'delivered'],
};
