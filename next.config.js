/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://xandercreditors-backend.onrender.com/api/:path*', // Proxy to Backend
      },
    ];
  },
};

module.exports = nextConfig;
