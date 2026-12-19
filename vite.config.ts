import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages: https://tichgianght-lang.github.io/minhailab/
export default defineConfig({
  base: '/minhailab/',
  plugins: [react()],
})
