import path from 'node:path';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  return {
    distDir: process.env.NEXT_DIST_DIR || '.next',
    reactStrictMode: true,
    poweredByHeader: false,
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
    images: { unoptimized: true },
    experimental: {
      optimizePackageImports: ['lucide-react', '@tanstack/react-query', '@readup/reading-engine'],
    },
    // Resolve the shared workspace packages (packages/*) from the monorepo root.
    turbopack: { root: path.join(__dirname, '../..') },
  };
}
