import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function handleProxyError(err, _req, res) {
  if (res && !res.headersSent) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: false,
        dbConnected: false,
        message: 'Backend server is not running on http://localhost:5000.',
      })
    );
  }
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', handleProxyError);
        },
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', handleProxyError);
        },
      },
    },
  },
});
