import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';

const config = [
  { ignores: ['.next/**', 'out/**', 'next-env.d.ts', '.wrangler/**'] },
  ...next,
  ...ts,
  // The site is static files, so next/image cannot resize anything for it.
  { rules: { '@next/next/no-img-element': 'off' } },
];
export default config;
