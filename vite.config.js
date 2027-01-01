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
        server.middlewares.use('/__simulator/trace', async (req, res, next) => {
          try {
            if (req.url === '/') return await referenceStream(req, res);
            const { referencePlan } = await server.ssrLoadModule(
              '/src/simulator/telemetry/reference.ts',
            );
            const plan = referencePlan(req.url);
            if (!plan) return res.writeHead(404).end();
            await referenceStream(req, res, plan);
          } catch (error) {
            next(error);
          }
        });
      },
    },
  ],
  build: { chunkSizeWarningLimit: 1600 },
});
