import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('.generated.json') || id.endsWith('/generated.json')) return id.includes('research.generated') ? 'research-data' : 'deck-data'
        },
      },
    },
  },
})
