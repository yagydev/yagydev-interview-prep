import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'local-reference-trace',
      apply: 'serve',
      async configureServer(server) {
        const { referenceStream } = await import('./scripts/simulator-stream.mjs');
        server.middlewares.use('/__simulator/trace', referenceStream);
      },
    },
  ],
  build: { chunkSizeWarningLimit: 1600 },
});
