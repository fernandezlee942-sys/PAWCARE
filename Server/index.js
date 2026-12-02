import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // Setiap request ke '/api' akan otomatis diteruskan ke server Express kamu
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})