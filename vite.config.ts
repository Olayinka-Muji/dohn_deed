import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps every path relative, so the build runs from any folder or host.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: { manualChunks: { three: ['three'], gsap: ['gsap'] } },
    },
  },
});
