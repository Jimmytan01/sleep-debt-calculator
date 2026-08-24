import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript' };

createServer(async (request, response) => {
  try {
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const file = normalize(join(root, requested));
    if (!file.startsWith(root)) throw new Error('forbidden');
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Not found');
  }
}).listen(Number(process.argv[2] || 4173), () => console.log(`Sleep Debt Calculator: http://localhost:${process.argv[2] || 4173}`));
