import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: true },
  server: {
    port: 3000,
    open: true,
    // host: true 제거 - 보안을 위해 allowedHosts만 사용
    allowedHosts: [
      'qlog.ex-em.com',
      '39.115.183.110',
      'localhost',
      '127.0.0.1'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3001', // 업로드 서버 주소
        changeOrigin: true,
        secure: false,
      },
    },
  }, // ← server 블록 닫고 콤마 필요
  preview: { port: 4173, open: true },
  assetsInclude: ['**/*.md'],
})
