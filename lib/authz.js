// lib/authz.js
import { NextResponse } from 'next/server';
import { MANAGE_ROLES } from '@/lib/roles';

export { MANAGE_ROLES }; // re-export so existing imports of MANAGE_ROLES from authz.js don't break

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