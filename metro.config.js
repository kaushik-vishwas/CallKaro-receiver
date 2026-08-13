const http = require('http');
const {getDefaultConfig} = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const BACKEND_PORT = 5000;
const PROXY_PREFIX = '/ck-api';

function collectBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/**
 * Proxy /ck-api/* through Metro (8081) → local backend (:5000)/api/*
 * Buffer the body (do not stream-pipe) — more reliable for Expo Go / iOS.
 */
config.server = {
  ...config.server,
  enhanceMiddleware: metroMiddleware => {
    return (req, res, next) => {
      if (!req.url || !req.url.startsWith(PROXY_PREFIX)) {
        return metroMiddleware(req, res, next);
      }

      const backendPath = `/api${req.url.slice(PROXY_PREFIX.length)}`;
      console.log(`[ck-api] ${req.method} ${req.url} → :${BACKEND_PORT}${backendPath}`);

      collectBody(req)
        .then(body => {
          const headers = {
            ...req.headers,
            host: `127.0.0.1:${BACKEND_PORT}`,
            'content-length': String(body.length),
          };
          // hop-by-hop headers should not be forwarded
          delete headers['transfer-encoding'];
          delete headers.connection;

          const proxyReq = http.request(
            {
              hostname: '127.0.0.1',
              port: BACKEND_PORT,
              path: backendPath,
              method: req.method,
              headers,
            },
            proxyRes => {
              const outHeaders = {...proxyRes.headers};
              res.writeHead(proxyRes.statusCode || 502, outHeaders);
              proxyRes.pipe(res);
            },
          );

          proxyReq.on('error', err => {
            console.error('[ck-api] backend proxy error:', err.message);
            res.writeHead(502, {'Content-Type': 'application/json'});
            res.end(
              JSON.stringify({
                success: false,
                message:
                  'Backend not reachable on :5000. Run: cd backend && npm start',
              }),
            );
          });

          if (body.length) {
            proxyReq.write(body);
          }
          proxyReq.end();
        })
        .catch(err => {
          console.error('[ck-api] body read error:', err.message);
          res.writeHead(500, {'Content-Type': 'application/json'});
          res.end(JSON.stringify({success: false, message: 'Proxy body error'}));
        });
    };
  },
};

module.exports = config;
