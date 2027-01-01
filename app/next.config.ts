import type { NextConfig } from 'next';

// The public site is plain static files (decision P-15).
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
