/* DEVARSHI — zero-dependency Node server for multi-device sync.
   Run:  node server.js   then open  http://<your-ip>:3000/  (guests)  and  /staff.html  (staff) on any device. */
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, ROOT = __dirname, FILE = path.join(ROOT, 'data.json');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
let state = {}; try { state = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {}
const clients = new Set();
http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/state' && req.method === 'GET') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(state)); }
  if (url === '/api/state' && req.method === 'PUT') {
    let b = ''; req.on('data', d => { b += d; if (b.length > 5e6) req.destroy(); });
    req.on('end', () => { try { state = JSON.parse(b); fs.writeFile(FILE, b, () => {}); clients.forEach(c => c.write('data: ' + b + '\n\n')); res.writeHead(204); res.end(); } catch (e) { res.writeHead(400); res.end(); } }); return;
  }
  if (url === '/api/events') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' }); res.write('retry: 2000\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return; }
  let f = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url)); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
}).listen(PORT, () => console.log('DEVARSHI running → http://localhost:' + PORT + '  (staff: /staff.html)'));
