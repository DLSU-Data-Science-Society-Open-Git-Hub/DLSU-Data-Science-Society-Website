// lib/authz.js
import { NextResponse } from 'next/server';

// ---------------------------------------------------------------------------
// Centralised role lists + access-control helper.
//
// Import EXECUTIVE_BOARD_ROLES / MANAGE_ROLES from here everywhere instead
// of redefining them per-controller, so they can't drift out of sync.
// ---------------------------------------------------------------------------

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
  'external relations officer',
];

/**
 * Call at the top of any create/update/delete handler.
 * Returns a NextResponse to short-circuit the request if access should be
 * denied, or null if the caller may proceed.
 *
 * Assumes request.user has already been populated by upstream auth
 * middleware (the same object userController's createUser already reads
 * via request.user?.role).
 */
export function requireManageAccess(request) {
  const user = request.user;

  if (!user) {
    return NextResponse.json(
      { message: 'You must be logged in to do this. Please sign in and try again.' },
      { status: 401 }
    );
  }

  if (!MANAGE_ROLES.includes(user.role)) {
    return NextResponse.json(
      {
        message:
          'You are not allowed to add, update, or remove this content. Please contact an Executive Board member or the Data and Research Officer for assistance.',
      },
      { status: 403 }
    );
  }

  return null;
}