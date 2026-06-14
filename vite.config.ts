import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// base './' keeps the build relocatable: it works at the domain root (Docker/nginx),
// under a sub-path (GitHub Pages /commanddeck/) and when opened from the filesystem.
// `react()` is cast because vitest bundles its own Vite copy, so the plugin's
// Plugin type comes from a different Vite instance than vitest/config expects.
export default defineConfig({
  base: './',
  plugins: [react() as never],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
