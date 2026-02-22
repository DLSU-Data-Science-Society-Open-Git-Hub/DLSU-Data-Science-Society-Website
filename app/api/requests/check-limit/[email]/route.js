// app/api/requests/check-limit/[email]/route.js
import { NextResponse } from 'next/server';
import { checkRequestLimit } from '@/controllers/requestController';
import connectDB from '@/lib/database';

export async function GET(request, { params }) {
  await connectDB();
  request.params = { email: params.email };
  return checkRequestLimit(request);
}