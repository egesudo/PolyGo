import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { aiDevPlugin } from './server/devPlugin';

export default defineConfig(({ mode }) => {
  // Server-only secrets are read here for the local /api/ai middleware; they are never `define`d into the client bundle.
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), aiDevPlugin(env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
