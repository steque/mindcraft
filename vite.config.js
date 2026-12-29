import { defineConfig } from 'vite';

// GitHub Pages 项目站点地址：https://steque.github.io/mindcraft/
export default defineConfig({
  base: '/mindcraft/',
  server: {
    host: '127.0.0.1',
    port: 5173
  },
  preview: {
    host: '127.0.0.1',
    port: 4180
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2020',
    cssCodeSplit: false,
    sourcemap: false
  }
});
