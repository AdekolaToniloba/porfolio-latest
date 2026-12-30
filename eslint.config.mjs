import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  // The approved mockup stays exactly as it is.
  {
    ignores: [
      '.next/**',
      'lagoon-v2/**',
      '.impeccable/**',
      'public/**',
      'next-env.d.ts',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  ...next,
  ...typescript,
  // For the pages router. This app writes its own document.
  { rules: { '@next/next/no-head-element': 'off' } },
];

export default config;
