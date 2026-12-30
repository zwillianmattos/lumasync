import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // changeOrigin must stay off: the server compares Origin with Host.
  server: { port: 5173, proxy: { '/ws': { target: 'ws://127.0.0.1:8080', ws: true } } },
})
