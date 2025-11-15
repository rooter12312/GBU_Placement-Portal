const http = require('http');

function request(method, path, payload = null) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: '127.0.0.1', port: 5000, path, method, headers: {} };
    let body = '';
    if (payload) {
      body = JSON.stringify(payload);
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['Content-Length'] = Buffer.byteLength(body);
    }
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', (e) => reject(e));
    if (body) req.write(body);
    req.end();
  });
}

(async () => {
  console.log('=== TEST 1: Health Check ===');
  try {
    const h = await request('GET', '/api/health');
    console.log(`Status: ${h.status}`);
    console.log(`Body: ${h.body}`);
  } catch (e) {
    console.error('Error:', e.message);
  }

  console.log('\n=== TEST 2: Student Registration ===');
  try {
    const payload = {
      username: 'John Doe',
      fatherName: 'Father Doe',
      rollNo: 'GBU2024001',
      dob: '2000-01-15',
      email: `student${Date.now()}@test.com`,
      phone: '9999999999',
      address: '123 Main St',
      course: 'B.Tech',
      year: '2nd',
      password: 'Password123!'
    };
    console.log(`Payload:`, JSON.stringify(payload, null, 2));
    const r = await request('POST', '/api/register', payload);
    console.log(`Status: ${r.status}`);
    console.log(`Body: ${r.body}`);
  } catch (e) {
    console.error('Error:', e.message);
  }

  console.log('\n=== TEST 3: Company Registration ===');
  try {
    const payload = {
      name: 'Tech Company',
      email: `company${Date.now()}@test.com`,
      password: 'Password123!'
    };
    console.log(`Payload:`, JSON.stringify(payload, null, 2));
    const r = await request('POST', '/api/company/register', payload);
    console.log(`Status: ${r.status}`);
    console.log(`Body: ${r.body}`);
  } catch (e) {
    console.error('Error:', e.message);
  }

  process.exit(0);
})();
