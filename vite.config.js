import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/to-do-list-javascript/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
});
