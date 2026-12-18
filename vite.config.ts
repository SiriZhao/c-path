import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/code-trail/',
  worker: { format: 'es' },
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Keep shared editor icons with the UI runtime instead of
            // requesting one sub-kilobyte helper per icon on route changes.
            { name: 'ui', test: /[\\/]node_modules[\\/](react|react-dom|scheduler|lucide-react)[\\/]/ },
            { name: 'catalog', test: /[\\/]generated[\\/](library|index|logos)\.json/ },
          ],
        },
      },
    },
  },
})
