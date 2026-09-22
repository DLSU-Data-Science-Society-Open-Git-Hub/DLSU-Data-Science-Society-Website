// lib/roles.js
// Client-safe role constants — import this in any "use client" component
// instead of redefining role lists locally, so frontend and backend stay
// in sync with lib/authz.js.

export const EXECUTIVE_BOARD_ROLES = [
  'president',
  'vice president',
  'secretary',
  'data and research head',
  'events and activities head',
  'external relations head',
  'human resources head',
  'marketing head',
];

// Roles allowed to add / update / remove content site-wide.
export const MANAGE_ROLES = [
  ...EXECUTIVE_BOARD_ROLES,
  'data and research officer',
];

export const OFFICER_ROLES = [
  'data and research officer',
  'events and activities officer',
  'external relations officer',
  'human resources officer',
  'marketing officer',
];