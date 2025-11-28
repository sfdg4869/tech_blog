import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: true },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://host.docker.internal:3001', // or 'http://cms:3001'
        changeOrigin: true,
        secure: false,
      },
    },
  }, // ← server 블록 닫고 콤마 필요
  preview: { port: 4173, open: true },
  assetsInclude: ['**/*.md'],
})
