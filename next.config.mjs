/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ESLint is available via `npm run lint`; don't fail production builds on it.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
