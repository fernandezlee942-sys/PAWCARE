import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173, // Port frontend Vite
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // Port backend Express kamu
        changeOrigin: true,
      },
    },
  },
})