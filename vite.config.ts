import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  base: '/',
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: isSsrBuild
      ? undefined
      : {
          output: {
            manualChunks(id: string) {
              const normalized = id.replace(/\\/g, '/');
              if (!normalized.includes('/node_modules/')) return undefined;
              if (/\/node_modules\/(react|react-dom|scheduler|lucide-react)\//.test(normalized)) {
                return 'react-vendor';
              }
              return undefined;
            },
          },
        },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: false,
    exclude: ['e2e/**', 'node_modules/**'],
  },
}));
