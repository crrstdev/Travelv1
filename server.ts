import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { isKnownPublicPath } from './src/utils/bookingLogic.ts';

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
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

function applySecurityHeaders(res: http.ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(self), camera=(), microphone=(), payment=()',
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
}

function injectGoogleVerification(html: string): string {
  const token = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  const safeToken = /^[A-Za-z0-9_-]{8,128}$/.test(token) ? token : '';
  const metaTag = safeToken
    ? `<meta name="google-site-verification" content="${safeToken}" />`
    : '';
  return html.replace('<!--GOOGLE_SITE_VERIFICATION_META-->', metaTag);
}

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

  // Confinement check against path traversal
  if (candidatePath !== distDir && !candidatePath.startsWith(distDir + path.sep)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  let fileToServe = candidatePath;
  const hasFileExt = path.extname(relativePath) !== '';
  let isSpaFallback = false;

  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    if (hasFileExt) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    fileToServe = path.resolve(distDir, 'index.html');
    isSpaFallback = true;
  }

  if (!fs.existsSync(fileToServe)) {
    res.statusCode = 404;
    res.end('Build output not found');
    return;
  }

  const ext = path.extname(fileToServe).toLowerCase();
  if (isSpaFallback && !isKnownPublicPath(decodedPath)) {
    res.statusCode = 404;
  } else {
    res.statusCode = 200;
  }

  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-cache');
    const rawHtml = fs.readFileSync(fileToServe, 'utf-8');
    res.end(injectGoogleVerification(rawHtml));
    return;
  }

  if (ext === '.webp' || ext === '.avif' || ext === '.jpg' || ext === '.png' || ext === '.woff2') {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  fs.createReadStream(fileToServe).pipe(res);
}

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  let viteMiddlewares:
    | ((
        req: http.IncomingMessage,
        res: http.ServerResponse,
        next: () => void,
      ) => void)
    | null = null;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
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

  const server = http.createServer((req, res) => {
    applySecurityHeaders(res);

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
    console.log(`Sahabat Holiday running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
