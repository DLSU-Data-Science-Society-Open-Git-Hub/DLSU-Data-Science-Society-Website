import { NextResponse } from 'next/server';
import { createRequest, getAllRequests } from '@/controllers/requestController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';
import { MANAGE_ROLES } from '@/lib/roles';

export async function POST(request) {
  await connectDB();
  return createRequest(request);
}

export async function GET(request) {
  await connectDB();

  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const authz = authorizeRoles(auth.user, ...MANAGE_ROLES);
  if (authz.error) {
    return NextResponse.json({ message: authz.error }, { status: authz.status });
  }

  request.user = auth.user;
  return getAllRequests(request);
}