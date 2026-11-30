import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  output: 'static',
  site: process.env.PUBLIC_SITE_URL || 'https://example.com',
  vite: {
    server: {
      // Local development only. Caddy proxies /api/* in Compose; Render uses PUBLIC_API_BASE_URL.
      proxy: { '/api': 'http://127.0.0.1:8080' },
    },
  },
});
