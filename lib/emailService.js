// lib/emailService.js
import nodemailer from 'nodemailer';
import dns from 'dns/promises';

let transporter = null;

export const initializeEmailService = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  return transporter;
};

export const verifyEmailDomain = async (email) => {
  try {
    const domain = email.split('@')[1];
    const mxRecords = await dns.resolveMx(domain);
    return mxRecords && mxRecords.length > 0;
  } catch (error) {
    console.log(`DNS verification failed for ${email}:`, error.message);
    return false;
  }
};

export const getTransporter = () => transporter;

// Initialize transporter
initializeEmailService();