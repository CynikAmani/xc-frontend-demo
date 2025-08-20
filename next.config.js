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
        destination: 'https://xandercreditors-backend.onrender.com/api/:path*', 
      },
    ];
  },
};

module.exports = nextConfig;

//https://xandercreditors-backend.onrender.com
//http://localhost:9999