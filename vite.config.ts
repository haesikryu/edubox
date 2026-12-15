import { classroom } from './dev/classroom.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), classroom()],
  base: '/edubox/',
})
