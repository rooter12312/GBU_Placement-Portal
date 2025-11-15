const http = require('http');
const fs = require('fs');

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
  const log = `Status: ${res.statusCode}\n`;
  fs.appendFileSync('test-output.txt', log);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      fs.appendFileSync('test-output.txt', `Response: ${JSON.stringify(parsed, null, 2)}\n`);
    } catch (e) {
      fs.appendFileSync('test-output.txt', `Parse error: ${data}\n`);
    }
  });
});

req.on('error', (e) => {
  fs.appendFileSync('test-output.txt', `Error: ${e.message}\n`);
});

fs.writeFileSync('test-output.txt', '');
fs.appendFileSync('test-output.txt', `Testing at ${new Date().toISOString()}\n`);
req.end();
