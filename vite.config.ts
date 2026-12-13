import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js lives in a lazy chunk that only loads for the terminal donut.
    chunkSizeWarningLimit: 700,
  },
})
