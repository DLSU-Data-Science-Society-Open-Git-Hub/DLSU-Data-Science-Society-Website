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

  request.user = auth.user;
  return getAllRequests(request);
}