import { NextResponse } from 'next/server';
import { createMessage, getAllMessages } from '@/controllers/messageController';
import { authenticateToken, authorizeRoles } from '@/middleware/authMiddleware';
import connectDB from '@/lib/database';
import { MANAGE_ROLES } from '@/lib/roles';

export async function POST(request) {
  await connectDB();
  return createMessage(request);
}

export async function GET(request) {
  await connectDB();

  const auth = await authenticateToken(request);
  if (auth.error) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  request.user = auth.user;
  return getAllMessages(request);
}