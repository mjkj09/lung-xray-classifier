import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    // Expose the server to the network (required for Docker)
    host: '0.0.0.0',
    port: 5173,
    // Exit if port 5173 is already in use, instead of automatically trying the next one
    strictPort: true,
    watch: {
      // Essential for Hot Reload to work correctly inside Docker
      usePolling: true,
    }
  }
})