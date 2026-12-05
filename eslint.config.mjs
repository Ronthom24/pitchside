import next from 'eslint-config-next'

const config = [
  ...next,
  { ignores: ['.next/**', 'node_modules/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts'] },
  {
    rules: {
      // Content/UI code intentionally uses plain <img> for generated SVG data URIs only.
      '@next/next/no-img-element': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]
export default config
