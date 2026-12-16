import type { IncomingMessage, ServerResponse } from 'node:http';
import baseHandler from './index.ts';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return baseHandler(req, res);
}
