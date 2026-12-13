import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// VITE_BASE lets the same build run at the domain root ('/') or under a
// sub-path such as GitHub Pages ('/lowpoly/'). The deploy workflow sets it.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  // '@/lib/materials' works from any depth under src/models/**.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        // Keep the heavy, rarely changing libraries in their own cached chunks so
        // adding a model only invalidates the small app chunk.
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'r3f', test: /node_modules[\\/](@react-three|maath|zustand|its-fine|suspend-react|react-reconciler|scheduler|camera-controls|three-stdlib|three-mesh-bvh|meshline|stats-gl|troika|hls|@monogrid|detect-gpu|glsl|@use-gesture|utility-types|tunnel-rat|react-use-measure|debounce|@mediapipe|@babel)[\\/]/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom)[\\/]/ },
          ],
        },
      },
    },
  },
})
