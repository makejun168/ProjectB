import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cpSync, renameSync } from 'node:fs'

const pages = { 'index.html': 'home.entry.html', 'skills.html': 'skills.entry.html' }

export default defineConfig({
  base: './',
  plugins: [
    vue({ template: { transformAssetUrls: false } }),
    {
      name: 'portfolio-pages',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split('?')[0]
          const entry = pages[path === '/' ? 'index.html' : path.slice(1)]
          if (typeof entry === 'string') req.url = req.url.replace(path, '/' + entry)
          next()
        })
      },
      writeBundle() {
        for (const [page, entry] of Object.entries(pages)) renameSync('dist/' + entry, 'dist/' + page)
        cpSync('assets', 'dist/assets', { recursive: true })
      },
    },
  ],
  build: {
    assetsDir: 'bundle',
    license: { fileName: 'bundle/third-party-licenses.md' },
    rolldownOptions: {
      input: Object.values(pages),
      output: {
        assetFileNames: (asset) =>
          asset.names[0]?.endsWith('.jpg') ? 'assets/[name][extname]' : 'bundle/[name]-[hash][extname]',
      },
    },
  },
})
