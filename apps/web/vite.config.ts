import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** A static host cannot send headers, so the policy ships inside the page. Only for builds: dev needs inline scripts. */
const csp = [
  "default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", "font-src 'self' data:",
  "img-src 'self' blob: data:", "media-src 'self' blob: data: https:",
  // Users may add their own https endpoint, so any https host is allowed. Scripts are not.
  "connect-src 'self' blob: data: https: http://127.0.0.1:* http://localhost:*",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ');
const cspPlugin: Plugin = {
  name: 'openheygen-csp', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
};
export default defineConfig({ base: './', plugins: [react(), cspPlugin], server: { host: '127.0.0.1', port: 5183 }, build: { target: 'es2023' } });
