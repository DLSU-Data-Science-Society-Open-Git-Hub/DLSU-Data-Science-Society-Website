// app/api/auth/logout/route.js
import { NextResponse } from 'next/server';
import { logout } from '@/controllers/authController';

export async function POST(request) {
  return logout(request);
}