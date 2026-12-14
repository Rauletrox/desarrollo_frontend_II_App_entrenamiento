import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { target: 'es2022' },
  server: { strictPort: true, watch: { ignored: ['**/coverage/**', '**/cypress/screenshots/**'] } },
})
