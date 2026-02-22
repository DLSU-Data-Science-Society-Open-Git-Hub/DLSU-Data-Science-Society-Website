// app/api/auth/google-login/route.js
import { NextResponse } from 'next/server';
import { googleLogin } from '@/controllers/authController';
import connectDB from '@/lib/database';

export async function POST(request) {
  await connectDB();
  return googleLogin(request);
}