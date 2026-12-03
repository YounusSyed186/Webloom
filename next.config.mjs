/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  experimental: {
    cpus: 1,
  },
  async headers() {
    return [
      {
        source: '/((?!_next/static|_next/image|favicon.ico|generated/).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=30, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
