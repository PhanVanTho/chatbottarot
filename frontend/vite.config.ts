import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  return {
    server: {
      port: 5173,
      host: '0.0.0.0',
      allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.io'],
      proxy: {
        '^/api/': {
          target: 'http://127.0.0.1:2643',
          changeOrigin: true,
        },
        '^/tarot/': {
          target: 'http://127.0.0.1:2643',
          changeOrigin: true,
        },
        '^/chat/': {
          target: 'http://127.0.0.1:2643',
          changeOrigin: true,
        },
        '^/admin/': {
          target: 'http://127.0.0.1:2643',
          changeOrigin: true,
        },
        '^/policies($|/)': {
          target: 'http://127.0.0.1:2643',
          changeOrigin: true,
        },
      }
    },
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.API_URL': JSON.stringify(''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
