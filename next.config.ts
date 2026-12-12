import type { NextConfig } from 'next';

const config: NextConfig = {
  // Do not compress responses, so a streamed answer is not held back.
  compress: false,

  // The browser only talks to this app. Every request to /api/something is
  // forwarded to the backend, so the login cookie works and no CORS is needed.
  async rewrites() {
    const api = process.env.API_URL ?? 'http://localhost:3001';
    return [{ source: '/api/:path*', destination: `${api}/:path*` }];
  },
};

export default config;
