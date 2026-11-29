import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

const base = process.env.VITE_BASE ?? '/';

// Cloudflare Web Analytics: counts page visits only, no cookies. Added only when GitHub Actions builds
// Simsen/MacPPPC itself, so local builds and forks never report.
const CF_BEACON =
  process.env.GITHUB_REPOSITORY === 'Simsen/MacPPPC'
    ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "587b4acd810844ecb85d7041fa422817"}'></script>`
    : '';

const cloudflareAnalytics = (): Plugin => ({
  name: 'cloudflare-web-analytics',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('</body>', `${CF_BEACON}</body>`),
});

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), cloudflareAnalytics()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
