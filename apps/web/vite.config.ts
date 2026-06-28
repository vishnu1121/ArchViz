import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The local Fastify analyzer API (added in Phase 5) is proxied during dev.
    proxy: {
      '/api': 'http://localhost:4317',
    },
  },
});
