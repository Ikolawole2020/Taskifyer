/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Disable Turbopack to fix "Unterminated regexp literal" build error
  // Turbopack has a parsing bug with this codebase at bookings/[id]/page.jsx:363
  turbo: {
    enable: false,
  },
};

module.exports = nextConfig;