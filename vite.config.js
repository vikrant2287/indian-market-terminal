import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dns from 'node:dns';
import https from 'node:https';

// Yahoo resolves to IPv6 first on some Windows networks; use IPv4 for the dev proxy.
dns.setDefaultResultOrder('ipv4first');
const yahooAgent = new https.Agent({ family: 4 });

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/yahoo': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        secure: true,
        agent: yahooAgent,
        rewrite: (path) => path.replace(/^\/api\/yahoo/, ''),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Market Terminal Prototype)',
        },
      },
    },
  },
});
