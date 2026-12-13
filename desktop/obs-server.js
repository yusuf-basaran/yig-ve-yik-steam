'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function createHandler(rootDir) {
  const resolvedRoot = path.resolve(rootDir);
  const realRoot = fs.realpathSync(resolvedRoot);

  return function handleRequest(req, res) {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    const rawUrl = String(req.url || '/');
    const urlPathOnly = rawUrl.split('#')[0].split('?')[0];
    let decoded = '';
    try {
      decoded = decodeURIComponent(urlPathOnly);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    if (decoded.indexOf('\0') !== -1 || decoded.indexOf('\\') !== -1) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const rawSegments = decoded.split('/');
    for (let s = 0; s < rawSegments.length; s += 1) {
      if (rawSegments[s] === '..') {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
    }

    const normalized = path.posix.normalize(decoded);
    if (normalized === '..' || normalized.startsWith('../') || normalized.indexOf('/../') !== -1) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const relRequest = normalized === '/' ? 'index.html' : normalized.replace(/^\/+/, '');
    const segments = relRequest.split('/').filter(Boolean);
    for (let i = 0; i < segments.length; i += 1) {
      if (segments[i] === '..' || segments[i].startsWith('.')) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
    }

    const allowedTopFiles = new Set(['index.html', 'art-preview.html', 'style.css']);
    const allowedTopDirs = new Set(['js', 'vendor']);
    const isAllowed =
      (segments.length === 1 && allowedTopFiles.has(segments[0])) ||
      (segments.length > 1 && allowedTopDirs.has(segments[0]));
    if (!isAllowed) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const candidate = path.resolve(resolvedRoot, relRequest);
    const relCheck = path.relative(resolvedRoot, candidate);
    if (!relCheck || relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.realpath(candidate, (rpErr, realPath) => {
      if (rpErr || !realPath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const realRel = path.relative(realRoot, realPath);
      if (!realRel || realRel.startsWith('..') || path.isAbsolute(realRel)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      fs.stat(realPath, (statErr, stats) => {
        if (statErr || !stats || !stats.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not Found');
          return;
        }

        const ext = path.extname(realPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': stats.size,
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff'
        });

        if (method === 'HEAD') {
          res.end();
          return;
        }

        const stream = fs.createReadStream(realPath);
        stream.on('error', () => {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          }
          res.end();
        });
        stream.pipe(res);
      });
    });
  };
}

function listenOnHost(server, port, host) {
  return new Promise((resolve, reject) => {
    function onError(err) {
      server.removeListener('listening', onListening);
      reject(err);
    }
    function onListening() {
      server.removeListener('error', onError);
      resolve(server.address());
    }
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

async function startObsServer(rootDir, preferredPort) {
  const root = path.resolve(rootDir || path.join(__dirname, '..'));
  const desiredPort = Number.isFinite(Number(preferredPort)) ? Number(preferredPort) : 47291;
  const server = http.createServer(createHandler(root));

  let addr = null;
  try {
    addr = await listenOnHost(server, desiredPort, '127.0.0.1');
  } catch (err) {
    if (err && err.code === 'EADDRINUSE' && desiredPort !== 0) {
      addr = await listenOnHost(server, 0, '127.0.0.1');
    } else {
      throw err;
    }
  }

  const actualPort = addr && typeof addr === 'object' ? addr.port : desiredPort;
  const url = 'http://127.0.0.1:' + actualPort + '/';

  function close() {
    return new Promise((resolve) => {
      if (!server.listening) {
        resolve();
        return;
      }
      server.close(() => resolve());
    });
  }

  return {
    url,
    port: actualPort,
    close
  };
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  startObsServer(root, process.env.OBS_PORT || 47291)
    .then((info) => {
      console.log('[YIG & YIK OBS Server] Serving static files on: ' + info.url);
      console.log('[YIG & YIK OBS Server] Example OBS Browser URL: ' + info.url + '?obs=1&channel=YOUR_CHANNEL');
      const shutdown = () => {
        info.close().then(() => process.exit(0));
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err) => {
      console.error('[YIG & YIK OBS Server] Failed to start:', err);
      process.exit(1);
    });
}

module.exports = {
  startObsServer
};
