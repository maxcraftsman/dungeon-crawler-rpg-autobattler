import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const root = new URL('./', import.meta.url);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8' };

const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/') path = '/index.html';
    // Serve only the application's public files, not repository metadata.
    if (!/^\/(?:(?:index|lab)\.html|(?:styles|game)\.css|src\/[a-zA-Z0-9_-]+\.js|src\/data\/(?:creature_catalog|creatures_level_1)\.json)$/.test(path)) {
      res.writeHead(404).end('Not found');
      return;
    }
    const body = await readFile(new URL(path.slice(1), root));
    res.writeHead(200, {
      'Content-Type': types[extname(path)],
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    const status = error instanceof URIError ? 400 : error.code === 'ENOENT' ? 404 : 500;
    res.writeHead(status).end(status === 500 ? 'Server error' : 'Not found');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port '+port+' is already in use. Set PORT to another port.' : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log('Digital Ruins: http://'+host+':'+port+' (Ctrl+C to stop)'));
