const nodemailer = require("nodemailer");
const dns = require('dns').promises;

let transporter;

const initializeEmailService = () => {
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

    transporter.verify(function(error, success) {
      if (error) {
        console.error("Email transporter error:", error.message);
        console.log("Email functionality will be disabled.");
      } else {
        console.log("Email server is ready to send messages");
      }
    });
  } else {
    console.warn("Email credentials not found in .env file");
    console.warn("Email functionality will be disabled.");
  }
  return transporter;
};

const verifyEmailDomain = async (email) => {
  try {
    const domain = email.split('@')[1];
    const mxRecords = await dns.resolveMx(domain);
    return mxRecords && mxRecords.length > 0;
  } catch (error) {
    console.log(`DNS verification failed for ${email}:`, error.message);
    return false;
  }
};

const getTransporter = () => transporter;

module.exports = {
  initializeEmailService,
  verifyEmailDomain,
  getTransporter
};