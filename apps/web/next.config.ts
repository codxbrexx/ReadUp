import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'export',
  images: { unoptimized: true },
  // Resolve the shared workspace packages (packages/*) from the monorepo root.
  turbopack: { root: path.join(__dirname, '../..') },
};

export default nextConfig;
