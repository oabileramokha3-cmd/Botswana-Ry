import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createPortalRouter, getDefaultStoragePaths } from './server/app.ts';

export { createPortalRouter };

export async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const { uploadDir } = getDefaultStoragePaths();
  await fs.mkdir(uploadDir, { recursive: true });

  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }));
  app.use('/api', createPortalRouter({ uploadDir }));

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app.listen(port, '0.0.0.0', () => {
    console.log(`RY AGRI Botswana server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  startServer().catch((error) => {
    console.error('Failed to start RY AGRI server:', error);
    process.exit(1);
  });
}
