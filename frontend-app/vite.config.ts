import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      // Enable polyfills for specific Node.js modules
      include: ['buffer', 'crypto', 'stream', 'util', 'events', 'url', 'fs', 'assert', 'path', 'zlib'],
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
    }),
  ],
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    exclude: ['@circle-fin/user-controlled-wallets'],
  },
  build: {
    rollupOptions: {
      external: ['@circle-fin/user-controlled-wallets'],
    },
  },
})
