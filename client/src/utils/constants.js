export const SAFETY_REMINDER =
  'Only report or capture evidence when it is safe to do so. Do not put yourself or others at risk.';

export const PRODUCT_TAGLINE =
  'A unified workflow that integrates evidence-based road-safety incident reporting, location awareness, structured incident classification, and report tracking into a single platform.';

export const REPORT_STATUSES = [
  'Submitted',
  'Under Review',
  'Verified',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const STATUS_CONFIG = {
  Submitted: {
    label: 'Submitted',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    description: 'Report received and queued for review.',
  },
  'Under Review': {
    label: 'Under Review',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    description: 'Under active evaluation by road safety authorities.',
  },
  Verified: {
    label: 'Verified',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotColor: 'bg-indigo-500',
    description: 'Report facts and evidence have been validated.',
  },
  'In Progress': {
    label: 'In Progress',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    dotColor: 'bg-purple-500',
    description: 'Corrective or enforcement action is underway.',
  },
  Resolved: {
    label: 'Resolved',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    description: 'Case has been concluded and addressed.',
  },
  Rejected: {
    label: 'Rejected',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    dotColor: 'bg-rose-500',
    description: 'Does not meet road safety criteria or insufficient evidence.',
  },
};

export const CATEGORY_COLORS = {
  'rash-driving': {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    badge: 'bg-orange-100 text-orange-800',
  },
  accident: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-800',
  },
  'drunk-driving': {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    badge: 'bg-rose-100 text-rose-800',
  },
  overspeeding: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800',
  },
  'hit-and-run': {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-800',
  },
};
