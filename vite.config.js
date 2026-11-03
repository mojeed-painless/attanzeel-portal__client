import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (id.includes('jspdf')) {
            return 'jspdf-lib';
          }

          if (id.includes('html2canvas')) {
            return 'html2canvas-lib';
          }

          if (id.includes('react-router-dom')) {
            return 'router';
          }

          if (id.includes('react') || id.includes('react-dom')) {
            return 'react-vendor';
          }

          if (id.includes('lucide-react')) {
            return 'icons';
          }

          if (
            id.includes('react-photo-album') ||
            id.includes('yet-another-react-lightbox') ||
            id.includes('prismjs')
          ) {
            return 'media-libs';
          }
        },
      },
    },
  },
})
