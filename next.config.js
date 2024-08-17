/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  distDir: 'build', // Specify your custom build directory here
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://xandercreditors-bbackend.onrender.com/api/:path*', // Proxy to Backend
      },
    ];
  },
};

module.exports = nextConfig;
