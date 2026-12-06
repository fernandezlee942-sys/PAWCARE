import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {

    /* Port frontend Vite */
    port: 5173,
    proxy: {
      '/api': {

        /* Port backend Express kamu */
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})