import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  esbuild: {
    jsxInject: `import React from 'react'`,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
     coverage: {
      provider: 'v8',
      exclude: [
        'src/main.jsx',
        'vitest.config.js',
        'vite.config.js',
        'setlist-frontend',
        'eslint.config.js',
        'src/App.jsx',
        'src/assets/**',
        'src/HeaderSpacer.tsx',
        'src/HeaderSearchbar.tsx',
        'src/NotImplementedInfo.tsx',
        'src/PageHeadline.tsx',
        'src/ImpressumPage.tsx',
      ],
    },
  },
});