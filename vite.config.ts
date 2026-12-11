import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { visitCounterPlugin } from './vite-plugin-visit-counter.js'
import { cmsPlugin } from './vite-plugin-cms.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), visitCounterPlugin(), cmsPlugin()],
})

