import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: app updates don't invalidate these in the browser cache.
        manualChunks: {
          chakra: ['@chakra-ui/react', '@emotion/react', '@emotion/styled'],
          charts: ['recharts'],
          supabase: ['@supabase/supabase-js'],
          motion: ['framer-motion'],
        },
      },
    },
  },
})
