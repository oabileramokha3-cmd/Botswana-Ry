import type { IncomingMessage, ServerResponse } from 'node:http';
import express from 'express';
import { createPortalRouter } from '../server/app.ts';

const app = express();
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const router = createPortalRouter();
app.use('/api', router);
app.use('/', router);

export function normalizeVercelUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenRoute = parsed.searchParams.get('__route');
  if (rewrittenRoute !== null) {
    parsed.searchParams.delete('__route');
    const remainingQuery = parsed.searchParams.toString();
    const normalizedPath = `/${rewrittenRoute.replace(/^\/+/, '')}`;
    return remainingQuery ? `${normalizedPath}?${remainingQuery}` : normalizedPath;
  }
  return rawUrl;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url) {
    req.url = normalizeVercelUrl(req.url);
  }
  return app(req as unknown as express.Request, res as unknown as express.Response);
}
