const http = require('http');
const { Duplex } = require('stream');
const app = require('../../server/server');

function normalizePath(event) {
  let path = event.path || '/';
  if (path.startsWith('/.netlify/functions/api')) {
    path = path.slice('/.netlify/functions/api'.length) || '/';
  }
  if (!path.startsWith('/api')) {
    path = `/api${path.startsWith('/') ? '' : '/'}${path}`;
  }

  let search = '';
  if (event.rawQuery) {
    search = `?${event.rawQuery}`;
  } else if (event.queryStringParameters && Object.keys(event.queryStringParameters).length > 0) {
    const params = new URLSearchParams(event.queryStringParameters);
    search = `?${params.toString()}`;
  }
  return `${path}${search}`;
}

function invokeExpress(expressApp, event) {
  return new Promise((resolve, reject) => {
    class MockSocket extends Duplex {
      constructor() {
        super();
        this.remoteAddress = event.headers?.['x-forwarded-for'] || '127.0.0.1';
        this.encrypted = true;
      }
      _read() {}
      _write(chunk, encoding, callback) {
        callback();
      }
      cork() {}
      uncork() {}
      setTimeout() { return this; }
      setNoDelay() { return this; }
      setKeepAlive() { return this; }
      address() {
        return { address: '127.0.0.1', family: 'IPv4', port: 443 };
      }
    }

    const socket = new MockSocket();
    const req = new http.IncomingMessage(socket);
    req.method = (event.httpMethod || 'GET').toUpperCase();
    req.url = normalizePath(event);
    req.headers = {};
    if (event.headers) {
      for (const [key, value] of Object.entries(event.headers)) {
        req.headers[key.toLowerCase()] = value;
      }
    }

    if (event.body) {
      const bodyBuffer = event.isBase64Encoded
        ? Buffer.from(event.body, 'base64')
        : Buffer.from(event.body, 'utf8');
      if (!req.headers['content-length']) {
        req.headers['content-length'] = String(bodyBuffer.length);
      }
      req.push(bodyBuffer);
    }
    req.push(null);

    const res = new http.ServerResponse(req);
    const chunks = [];
    let settled = false;

    res.assignSocket(socket);

    res.write = (chunk, encoding, cb) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8'));
      }
      if (typeof encoding === 'function') encoding();
      else if (typeof cb === 'function') cb();
      return true;
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8'));
      }
      if (typeof chunk === 'function') chunk();
      else if (typeof encoding === 'function') encoding();
      else if (typeof cb === 'function') cb();

      if (settled) return res;
      settled = true;

      const rawHeaders = res.getHeaders();
      const headers = {};
      for (const [k, v] of Object.entries(rawHeaders)) {
        headers[k] = Array.isArray(v) ? v.join(', ') : String(v);
      }
      if (!headers['content-type']) {
        headers['content-type'] = 'application/json; charset=utf-8';
      }

      res.finished = true;
      res.writableEnded = true;
      res.emit('finish');

      resolve({
        statusCode: res.statusCode || 200,
        headers,
        body: Buffer.concat(chunks).toString('utf8'),
      });
      return res;
    };

    res.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    expressApp(req, res);
  });
}

exports.handler = async (event, context) => {
  if (context) {
    context.callbackWaitsForEmptyEventLoop = false;
  }
  try {
    return await invokeExpress(app, event);
  } catch (error) {
    console.error('Netlify API error:', error);
    return {
      statusCode: 500,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ success: false, message: 'Serverless function error' }),
    };
  }
};
