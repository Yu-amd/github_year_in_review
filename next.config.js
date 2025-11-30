/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['avatars.githubusercontent.com', 'github.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.githubusercontent.com',
      },
    ],
  },
  // Optimize bundle size
  swcMinify: true,
  // Enable compression
  compress: true,
  // Production source maps (optional - can disable for smaller builds)
  productionBrowserSourceMaps: false,
}

module.exports = nextConfig

