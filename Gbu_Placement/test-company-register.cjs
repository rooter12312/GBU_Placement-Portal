const http = require('http');

function post(path, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const opts = {
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', (e) => reject(e));
    req.write(body);
    req.end();
  });
}

(async () => {
  try {
    console.log('Testing company registration...\n');
    
    const payload = {
      name: 'FutureInnovate',
      email: `future${Date.now()}@test.com`,
      contact_person: 'Sarah Connor',
      contact_phone: '7766554433',
      required_course: 'B.Tech',
      min_year: '2nd',
      password: 'SecurePass123'
    };
    
    console.log('Sending request:', JSON.stringify(payload, null, 2));
    
    const result = await post('/api/company/register', payload);
    console.log('\nStatus:', result.status);
    console.log('Response:', result.body);
    
    if (result.status === 200) {
      console.log('\n✓ SUCCESS - Company registration works!');
    } else {
      console.log('\n✗ FAILED - Unexpected status code');
    }
  } catch (e) {
    console.error('✗ Error:', e.message);
  }
  
  process.exit(0);
})();
