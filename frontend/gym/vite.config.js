import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    // Code splitting strategy
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'vendor': [
            'react',
            'react-dom',
            'react-router-dom',
            'react-redux',
            'redux',
            '@reduxjs/toolkit',
          ],
          'ui-vendors': [
            'react-hot-toast',
          ],
        },
      },
    },
    // Optimize chunk size
    chunkSizeWarningLimit: 1000, // 1MB chunks
    minify: 'terser', // Better minification
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in prod
      },
    },
  },
  // Optimizations
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'react-redux',
      '@reduxjs/toolkit',
      'react-hot-toast',
    ],
  },
  // Performance: preload critical chunks
  server: {
    middlewareMode: false,
    preTransformRequests: ['/src/main.jsx'],
  },
})
