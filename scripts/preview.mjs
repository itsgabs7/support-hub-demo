import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const files = new Set(JSON.parse(await readFile(new URL('./publish-files.json', import.meta.url))));
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)));
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const port = Number(process.env.DEMO_PORT || 4173);
const server = createServer(async (request, response) => {
  let path;
  try {
    path = new URL(request.url, 'http://127.0.0.1').pathname;
  } catch {
    response.writeHead(400, headers).end();
    return;
  }
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end();
    return;
  }
  if (path !== '/' && !files.has(file)) {
    response.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }
  try {
    const data = await readFile(new URL('../dist/' + file, import.meta.url));
    response.writeHead(200, { ...headers, 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch {
    response.writeHead(500, headers).end();
  }
});
server.listen(port, '127.0.0.1', () => console.log('Support Hub Demo: http://127.0.0.1:' + port));
