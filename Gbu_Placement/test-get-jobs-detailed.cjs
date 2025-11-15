const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 5000,
  path: '/api/company/1/jobs',
  method: 'GET',
  headers: {
    'Accept': 'application/json'
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log('Response:', JSON.stringify(parsed, null, 2));
      if (parsed.error) {
        console.log('\n🔴 ERROR:', parsed.error);
      }
    } catch (e) {
      console.log('Could not parse JSON:', data);
    }
  });
});

req.on('error', (e) => {
  console.error(`Problem: ${e.message}`);
});

console.log('Fetching company 1 jobs...');
req.end();
