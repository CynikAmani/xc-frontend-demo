/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['xandercreditors-backend.onrender.com', 'localhost'],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:9999/api/:path*', 
      },
    ];
  },
};

module.exports = nextConfig;

//https://xandercreditors-backend.onrender.com
//http://localhost:9999