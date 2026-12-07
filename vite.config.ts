import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // forward /api requests to the ngrok URL during development
      '/api': {
        target: process.env.NGROK_URL || 'https://towered-nonsupplementally-dee.ngrok-free.dev',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
})
