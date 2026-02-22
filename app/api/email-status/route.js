// app/api/email-status/route.js
import { NextResponse } from 'next/server';
import { getTransporter } from '@/lib/emailService';

export async function GET() {
  return NextResponse.json({
    emailConfigured: !!(process.env.EMAIL_USER && process.env.EMAIL_PASS),
    hasTransporter: !!getTransporter(),
    emailUser: process.env.EMAIL_USER ? "set" : "not set",
    emailPass: process.env.EMAIL_PASS ? "set" : "not set"
  });
}