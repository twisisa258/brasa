import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { compression } from 'vite-plugin-compression2';

export default defineConfig({
  plugins: [
    react(),
    // Item 17: gzip + brotli pré-comprimidos (o servidor serve o .br/.gz se estiver configurado, ver deploy/)
    compression({ algorithms: ['gzip', 'brotliCompress'], exclude: [/\.(avif|webp|png|jpe?g|woff2?)$/i] })
  ],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['react-router-dom']
        }
      }
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.js'],
    globals: true,
    testTimeout: 60000
  }
});
