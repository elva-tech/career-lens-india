import { loadEnv, type Plugin, type ViteDevServer } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthSetup,
  handleCmsActivity,
  handleCmsAdmin,
  handleCmsMedia,
  handleCmsPublic,
  handleCmsUpload,
} from './api/_lib/handlers.js'

type MiddlewareFn = (req: IncomingMessage, res: ServerResponse) => Promise<void>

function attachCmsRoutes(server: ViteDevServer | { middlewares: ViteDevServer['middlewares'] }) {
  const routes: Array<[string, MiddlewareFn]> = [
    ['/api/auth/login', handleAuthLogin],
    ['/api/auth/logout', handleAuthLogout],
    ['/api/auth/me', handleAuthMe],
    ['/api/auth/setup', handleAuthSetup],
    ['/api/cms/public', handleCmsPublic],
    ['/api/cms/admin', handleCmsAdmin],
    ['/api/cms/activity', handleCmsActivity],
    ['/api/cms/upload', handleCmsUpload],
    ['/api/cms/media', handleCmsMedia],
  ]

  for (const [routePath, handler] of routes) {
    server.middlewares.use(routePath, (req, res, next) => {
      handler(req, res).catch((err) => {
        console.error(`CMS middleware error on ${routePath}:`, err)
        if (!res.headersSent) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Internal server error' }))
        } else {
          next(err)
        }
      })
    })
  }
}

export function cmsPlugin(): Plugin {
  return {
    name: 'careerlens-cms',
    configResolved(config) {
      const env = loadEnv(config.mode, process.cwd(), '')
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v
        }
      }
    },
    configureServer(server) {
      attachCmsRoutes(server)
    },
    configurePreviewServer(server) {
      const env = loadEnv('production', process.cwd(), '')
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v
        }
      }
      attachCmsRoutes(server)
    },
  }
}
