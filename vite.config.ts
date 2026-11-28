import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import pwa from './scripts/pwa.cjs';
export default defineConfig({ plugins: [react()], base: pwa.normalizeBase(process.env.BASE_PATH), server: {host: '0.0.0.0'} });
