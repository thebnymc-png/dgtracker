import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static SPA build for Cloudflare Pages. Relative base so it works from any
// subpath the Pages project is served under.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
