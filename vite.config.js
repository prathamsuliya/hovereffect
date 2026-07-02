import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        water: resolve(__dirname, 'water.html'),
        fire: resolve(__dirname, 'fire.html'),
        smoke: resolve(__dirname, 'smoke.html'),
        lightning: resolve(__dirname, 'lightning.html')
      }
    }
  }
})
