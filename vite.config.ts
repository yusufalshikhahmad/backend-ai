import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
            if (id.includes('lucide-react')) return 'vendor-icons';
            return 'vendor-misc';
          }
          if (id.includes('/src/data/m5AdvancedNlp') || id.includes('/src/data/m6Sem4')) {
            return 'curriculum-sem4-nlp';
          }
          if (id.includes('/src/data/m4Sem2') || id.includes('/src/data/m14Core')) {
            return 'curriculum-sem1-3';
          }
          if (id.includes('/src/data/aib100') || id.includes('/src/data/referenceHub')) {
            return 'curriculum-aib100-ref';
          }
          if (id.includes('/src/ai/')) {
            return 'ai-404found-engine';
          }
          return undefined;
        },
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
