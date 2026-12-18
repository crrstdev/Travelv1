import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { applySecurityHeaders, createApiHandler } from './server/app.ts';
import { createDatabase } from './server/db.ts';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

function serveStaticDist(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  distDir: string,
): void {
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.statusCode = 400;
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const candidatePath = path.resolve(distDir, relativePath || 'index.html');

  // Strict path-traversal confinement check
  if (candidatePath !== distDir && !candidatePath.startsWith(distDir + path.sep)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  let fileToServe = candidatePath;
  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    fileToServe = path.resolve(distDir, 'index.html');
  }

  if (!fs.existsSync(fileToServe)) {
    res.statusCode = 404;
    res.end('Build output not found');
    return;
  }

  const ext = path.extname(fileToServe).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(fileToServe).pipe(res);
}

async function startServer() {
  const db = createDatabase();
  const handleApiRequest = createApiHandler({ db });
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  let viteMiddlewares: ((
    req: http.IncomingMessage,
    res: http.ServerResponse,
    next: () => void,
  ) => void) | null = null;

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        allowedHosts: true,
      },
      appType: 'spa',
    });
    viteMiddlewares = vite.middlewares;
  }

  const distDir = path.resolve(process.cwd(), 'dist');

  const server = http.createServer(async (req, res) => {
    applySecurityHeaders(res);
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      try {
        await handleApiRequest(req, res);
      } catch (err) {
        console.error('API error:', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Terjadi kesalahan internal pada server.' }));
        }
      }
      return;
    }

    if (viteMiddlewares) {
      viteMiddlewares(req, res, () => {
        if (!res.headersSent) {
          res.statusCode = 404;
          res.end('Not Found');
        }
      });
      return;
    }

    serveStaticDist(req, res, distDir);
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`Sahabat Holiday server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
