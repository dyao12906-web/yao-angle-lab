import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { POST as generateWithAI } from './api/generate.js'
import { POST as memoryWithAI } from './api/memory.js'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))

function localApiPlugin() {
  let fileEnv = {}

  const createMiddleware = (handler) => async (request, response, next) => {
    if (request.method !== 'POST') {
      next()
      return
    }

    try {
      const chunks = []
      for await (const chunk of request) chunks.push(chunk)
      const body = Buffer.concat(chunks)
      const apiRequest = new Request('http://localhost/api/generate', {
        method: 'POST',
        headers: {
          'content-type': request.headers['content-type'] || 'application/json',
        },
        body,
      })
      const apiResponse = await handler(apiRequest, {
        ...process.env,
        ...fileEnv,
      })
      response.statusCode = apiResponse.status
      apiResponse.headers.forEach((value, key) => response.setHeader(key, value))
      response.end(await apiResponse.text())
    } catch {
      response.statusCode = 500
      response.setHeader('content-type', 'application/json; charset=utf-8')
      response.end(JSON.stringify({ error: '本地 API 服务发生错误。' }))
    }
  }

  return {
    name: 'angle-lab-local-api',
    configResolved(config) {
      fileEnv = loadEnv(config.mode, projectRoot, '')
    },
    configureServer(server) {
      server.middlewares.use('/api/generate', createMiddleware(generateWithAI))
      server.middlewares.use('/api/memory', createMiddleware(memoryWithAI))
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/generate', createMiddleware(generateWithAI))
      server.middlewares.use('/api/memory', createMiddleware(memoryWithAI))
    },
  }
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  build: {
    rollupOptions: {
      input: {
        portfolio: resolve(projectRoot, 'index.html'),
        angleLab: resolve(projectRoot, 'angle-lab/index.html'),
        memoryInn: resolve(projectRoot, 'memory-inn/index.html'),
        greyline: resolve(projectRoot, 'greyline/index.html'),
        greyline3d: resolve(projectRoot, 'greyline-3d/index.html'),
        herbJianghu: resolve(projectRoot, 'herb-jianghu/index.html'),
      },
    },
  },
})
