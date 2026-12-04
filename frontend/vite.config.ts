import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function resolveAppVersion(): string {
  const rootVersionPath = path.resolve(__dirname, '../VERSION');
  if (fs.existsSync(rootVersionPath)) {
    const raw = fs.readFileSync(rootVersionPath, 'utf-8').trim();
    if (raw) return raw;
  }
  const pkgPath = path.resolve(__dirname, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    if (pkg.version) return String(pkg.version).trim();
  }
  return '1.0.0';
}

export default defineConfig(({ mode }) => {
  const appVersion = resolveAppVersion();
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
      __APP_VERSION__: JSON.stringify(appVersion),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
