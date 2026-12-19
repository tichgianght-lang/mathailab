import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages: https://tichgianght-lang.github.io/mathailab/
export default defineConfig({
  base: '/mathailab/',
  plugins: [react()],
})
