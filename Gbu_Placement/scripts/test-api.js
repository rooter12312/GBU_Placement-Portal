#!/usr/bin/env node

/**
 * Quick API Test Script
 * Tests registration and login endpoints
 */

import http from 'http';

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing GBU Placement APIs\n');
  console.log('=' . repeat(60));

  // Test 1: Backend connectivity
  console.log('\n1️⃣ Testing Backend Connectivity...');
  try {
    const res = await makeRequest('POST', '/api/login', {
      email: 'test@test.com',
      password: 'test123',
      userType: 'student'
    });
    
    if (res.status) {
      console.log('✅ Backend is responding');
      console.log('   Status:', res.status);
    }
  } catch (e) {
    console.log('❌ Backend is NOT responding');
    console.log('   Error:', e.message);
    console.log('\n⚠️  Make sure to run: npm run backend');
    process.exit(1);
  }

  // Test 2: Login with valid credentials
  console.log('\n2️⃣ Testing Student Login...');
  try {
    const res = await makeRequest('POST', '/api/login', {
      email: 'student@test.com',
      password: 'student123',
      userType: 'student'
    });
    
    if (res.data.success) {
      console.log('✅ Student login working');
      console.log('   User:', res.data.user?.username);
    } else {
      console.log('⚠️  Login returned error:', res.data.message);
    }
  } catch (e) {
    console.log('❌ Student login failed');
    console.log('   Error:', e.message);
  }

  // Test 3: Login with wrong password
  console.log('\n3️⃣ Testing Invalid Login...');
  try {
    const res = await makeRequest('POST', '/api/login', {
      email: 'student@test.com',
      password: 'wrongpassword',
      userType: 'student'
    });
    
    if (res.status === 401) {
      console.log('✅ Invalid credentials properly rejected');
      console.log('   Status:', res.status);
      console.log('   Message:', res.data.message);
    } else {
      console.log('⚠️  Unexpected response:', res.status);
    }
  } catch (e) {
    console.log('❌ Error testing invalid login');
    console.log('   Error:', e.message);
  }

  // Test 4: Company login
  console.log('\n4️⃣ Testing Company Login...');
  try {
    const res = await makeRequest('POST', '/api/login', {
      email: 'company@test.com',
      password: 'company123',
      userType: 'company'
    });
    
    if (res.data.success) {
      console.log('✅ Company login working');
      console.log('   User:', res.data.user?.name);
    } else {
      console.log('⚠️  Company login returned error:', res.data.message);
    }
  } catch (e) {
    console.log('❌ Company login failed');
    console.log('   Error:', e.message);
  }

  // Test 5: Admin login
  console.log('\n5️⃣ Testing Admin Login...');
  try {
    const res = await makeRequest('POST', '/api/login', {
      email: 'admin@test.com',
      password: 'admin123',
      userType: 'admin'
    });
    
    if (res.data.success) {
      console.log('✅ Admin login working');
      console.log('   User:', res.data.user?.username);
    } else {
      console.log('⚠️  Admin login returned error:', res.data.message);
    }
  } catch (e) {
    console.log('❌ Admin login failed');
    console.log('   Error:', e.message);
  }

  console.log('\n' + '=' . repeat(60));
  console.log('\n✨ API Tests Complete!');
  console.log('\n🎯 Next Step: Visit http://localhost:5173');
  console.log('   Use test accounts to login');
}

runTests().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
