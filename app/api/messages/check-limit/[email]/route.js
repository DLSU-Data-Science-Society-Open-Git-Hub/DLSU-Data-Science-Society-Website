// app/api/messages/check-limit/[email]/route.js
import { NextResponse } from 'next/server';
import { checkMessageLimit } from '@/controllers/messageController';
import connectDB from '@/lib/database';

export async function GET(request, { params }) {
  await connectDB();
  request.params = { email: params.email };
  return checkMessageLimit(request);
}