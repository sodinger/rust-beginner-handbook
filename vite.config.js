import { defineConfig } from 'vite';

// Tauri 2 固定从 1420 端口读取开发服务器。
export default defineConfig({
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
  },
  build: {
    target: 'es2021',
    outDir: 'dist',
    emptyOutDir: true,
  },
});
