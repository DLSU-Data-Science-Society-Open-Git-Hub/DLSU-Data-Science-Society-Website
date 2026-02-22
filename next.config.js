// next.config.js
const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'cloudinary', 'nodemailer'],
  
  turbopack: {
    root: path.resolve(__dirname),
    resolveExtensions: ['.mdx', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
    // Add alias resolution for Turbopack
    resolveAlias: {
      '@': path.resolve(__dirname),
    },
  },
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/**',
      },
    ],
  },
  
  experimental: {
    serverComponentsBodySizeLimit: '10mb',
  },
  
  // Add webpack alias fallback
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname),
    };
    return config;
  },
}

module.exports = nextConfig