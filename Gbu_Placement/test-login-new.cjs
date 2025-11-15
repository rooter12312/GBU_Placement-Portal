const http = require('http');

const loginData = {
  email: 'newcompany@test.com',
  password: 'MyPass123',
  userType: 'company'
};

const options = {
  hostname: '127.0.0.1',
  port: 5000,
  path: '/api/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(JSON.stringify(loginData))
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', data);
  });
});

req.on('error', (e) => {
  console.error(`Problem: ${e.message}`);
});

console.log('Testing login with newcompany@test.com...');
req.write(JSON.stringify(loginData));
req.end();
