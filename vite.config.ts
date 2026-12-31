import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  server: {
    allowedHosts: ['xuyuejun-macbook.local'],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'three-core', test: /three\.core\.js$/ },
            { name: 'three-webgl', test: /three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
