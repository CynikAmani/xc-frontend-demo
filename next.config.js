/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  distDir: 'build', // Specify your custom build directory here
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:7000/api/:path*', // Proxy to Backend
      },
    ];
  },
};

module.exports = nextConfig;
