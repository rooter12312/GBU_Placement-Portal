const http = require('http');

function get(path) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: '127.0.0.1', port: 5000, path, method: 'GET' };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', (e) => reject(e));
    req.end();
  });
}

function post(path, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const opts = { hostname: '127.0.0.1', port: 5000, path, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', (e) => reject(e));
    req.write(body);
    req.end();
  });
}

(async () => {
  try {
    console.log('GET /api/health');
    const h = await get('/api/health');
    console.log('status', h.status);
    console.log('body:', h.body && h.body.substring(0,4000));
  } catch (e) {
    console.error('health error', e && e.stack ? e.stack : e);
  }

  try {
    console.log('\nPOST /api/register');
    const payload = { name: 'Check Pilot', email: 'checkpilot+copilot@example.com', password: 'Password123!', college: 'Test College' };
    const r = await post('/api/register', payload);
    console.log('status', r.status);
    console.log('headers', r.headers);
    console.log('body:', r.body && r.body.substring(0,8000));
  } catch (e) {
    console.error('register error', e && e.stack ? e.stack : e);
  }
})();
