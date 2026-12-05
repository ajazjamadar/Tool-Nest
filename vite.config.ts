import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Allow public client-safe Vercel Supabase integration variables alongside VITE_*
  envPrefix: ['VITE_', 'NEXT_PUBLIC_SUPABASE_'],
});
