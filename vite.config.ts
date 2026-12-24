import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleEnquiryRequest } from './api/enquiry';

function vestLocalApiPlugin(): Plugin {
  const applyEnv = (mode: string) => {
    // Load ALL env keys (including non-VITE_ Brevo server secrets) strictly into server process.env
    const loaded = loadEnv(mode, process.cwd(), '');
    for (const key of ['BREVO_API_KEY', 'BREVO_SENDER_EMAIL', 'BREVO_SENDER_NAME', 'VEST_NOTIFICATION_EMAIL']) {
      if (loaded[key] !== undefined) {
        process.env[key] = loaded[key];
      }
    }
  };

  let activeMode = 'development';

  const createMiddleware = () => {
    return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
      const urlPath = (req.url || '').split('?')[0];
      if (
        urlPath === '/api/contact' ||
        urlPath === '/api/marketplace-enquiry' ||
        urlPath === '/api/enquiry'
      ) {
        // Reload .env.local edits immediately during local dev/preview
        applyEnv(activeMode);
      }
      if (urlPath === '/api/contact') {
        void handleEnquiryRequest(req, res, 'contact');
        return;
      }
      if (urlPath === '/api/marketplace-enquiry') {
        void handleEnquiryRequest(req, res, 'property');
        return;
      }
      if (urlPath === '/api/enquiry') {
        void handleEnquiryRequest(req, res, 'contact');
        return;
      }
      next();
    };
  };

  return {
    name: 'vest-local-api-middleware',
    configResolved(config) {
      activeMode = config.mode;
      applyEnv(activeMode);
    },
    configureServer(server) {
      server.middlewares.use(createMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), vestLocalApiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['gsap', 'lenis', 'framer-motion'],
        },
      },
    },
  },
});
