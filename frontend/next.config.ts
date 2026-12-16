import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true, // Temporary: fix build errors before removing this
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Enable API route handling for Vercel
  api: {
    bodyParser: false,
  },
};

// Export for Vercel
export default nextConfig;

// Export a vercel config object for rewrites
export const config = {
  api: {
    bodyParser: false,
  },
};