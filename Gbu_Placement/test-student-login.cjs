const http = require('http');

const loginData = {
  email: 'test@example.com',
  password: 'testpass123',
  userType: 'student'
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
  console.log([LOGIN] Status: );
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('[LOGIN] Response body:', data);
  });
});

req.on('error', (e) => {
  console.error([LOGIN] Error: );
});

console.log('[LOGIN] Sending student login test...');
req.write(JSON.stringify(loginData));
req.end();
