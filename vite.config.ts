import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
  },
  resolve: {
    alias: {
      WebSdk: path.resolve(__dirname, 'src/websdk-shim.js'),
      '@digitalpersona/core': path.resolve(__dirname, 'node_modules/@digitalpersona/core/dist/es5/index.js'),
    },
  },
  optimizeDeps: {
    exclude: ['WebSdk', '@digitalpersona/devices', '@digitalpersona/core'],
  },
})