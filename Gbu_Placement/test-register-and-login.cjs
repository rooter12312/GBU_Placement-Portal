const http = require('http');

const testEmail = 'testcorp@test.com';
const testPassword = 'TestPass123';
const testCompany = 'TestCorp';

// Step 1: Register company
const registerData = {
  name: testCompany,
  email: testEmail,
  contact_person: 'John Smith',
  phone: '9876543210',
  required_course: 'CSE',
  min_year: '2',
  password: testPassword
};

function register() {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(registerData);
    
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/company/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log(`[Register] Status: ${res.statusCode}`);
        try {
          const result = JSON.parse(data);
          console.log(`[Register] Response:`, result.success ? 'Success' : result.message);
          resolve(res.statusCode === 200);
        } catch (e) {
          console.log(`[Register] Parse error:`, data);
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Step 2: Login with the registered company
function login() {
  return new Promise((resolve, reject) => {
    const loginData = {
      email: testEmail,
      password: testPassword,
      userType: 'company'
    };
    
    const postData = JSON.stringify(loginData);
    
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log(`[Login] Status: ${res.statusCode}`);
        try {
          const result = JSON.parse(data);
          if (result.success) {
            console.log(`[Login] ✓ Success!`);
            console.log(`[Login] User:`, result.user);
          } else {
            console.log(`[Login] ✗ Failed:`, result.message);
          }
          resolve(res.statusCode === 200);
        } catch (e) {
          console.log(`[Login] Parse error:`, data);
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function test() {
  try {
    console.log('=== Company Registration & Login Test ===\n');
    
    console.log(`Registering company: ${testCompany}`);
    const regSuccess = await register();
    
    if (regSuccess) {
      console.log('\nWaiting 1 second before login...');
      await new Promise(r => setTimeout(r, 1000));
      
      console.log(`\nAttempting login with email: ${testEmail}`);
      await login();
    } else {
      console.log('Registration failed, skipping login test');
    }
  } catch (e) {
    console.error('Error:', e.message);
  }
}

test();
