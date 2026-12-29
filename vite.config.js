import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/pavel-portfolio/', // Change to '/' if your repo is Pavel-4n.github.io
})