import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// En desarrollo, el proxy envía /api al backend (puerto 8080). Así el navegador ve UN solo origen:
// no hay problemas de CORS y la cookie HttpOnly del refresh token funciona con SameSite=Strict.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: process.env.VITE_BACKEND_URL || 'http://localhost:8080', changeOrigin: false },
    },
  },
});
