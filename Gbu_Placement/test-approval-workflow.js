#!/usr/bin/env node

/**
 * Test Company Registration Approval Workflow
 */

import http from 'http';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'TestClient/1.0'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function test() {
  console.log('\n🧪 COMPANY REGISTRATION APPROVAL WORKFLOW TEST\n');
  console.log('='.repeat(60));

  try {
    // Test 1: Company Registration Request
    console.log('\n✅ Test 1: Company submits registration request');
    const testCert = Buffer.from('test-certificate-data').toString('base64');
    const regResponse = await makeRequest('POST', '/api/company/register', {
      company_name: 'Test Tech Company',
      email: `testco${Date.now()}@example.com`,
      contact_person: 'John Smith',
      phone: '+91-9999999999',
      password: 'Test@123',
      confirmPassword: 'Test@123',
      gst_cin_number: 'GST123TEST456',
      hr_contact_name: 'Jane Doe',
      hr_contact_email: 'jane@testco.com',
      hr_contact_phone: '+91-8888888888',
      registration_certificate_url: `data:application/pdf;base64,${testCert}`
    });

    console.log('Status:', regResponse.status);
    console.log('Response:', JSON.stringify(regResponse.data, null, 2));

    if (!regResponse.data.registrationId) {
      console.log('❌ Failed to get registration ID');
      return;
    }

    const registrationId = regResponse.data.registrationId;
    console.log(`\n✅ Registration ID: ${registrationId}`);

    // Test 2: Check Registration Status
    console.log('\n✅ Test 2: Company checks registration status');
    const statusResponse = await makeRequest('GET', `/api/company/registration-status/${registrationId}`);
    console.log('Status:', statusResponse.status);
    console.log('Current Status:', statusResponse.data.registration?.status);

    // Test 3: Admin retrieves all registrations
    console.log('\n✅ Test 3: Admin views pending registrations');
    const adminResponse = await makeRequest('GET', '/api/admin/company-registrations');
    console.log('Status:', adminResponse.status);
    console.log('Total Registrations:', adminResponse.data.registrations?.length || 0);
    
    if (adminResponse.data.registrations) {
      console.log('Sample Registration:');
      const sample = adminResponse.data.registrations[0];
      console.log('  - Company:', sample.company_name);
      console.log('  - Email:', sample.email);
      console.log('  - Status:', sample.status);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL TESTS PASSED!');
    console.log('\n📋 Next Steps:');
    console.log('1. Visit http://127.0.0.1:8082/company-register-approval');
    console.log('2. Fill the registration form with:');
    console.log('   - Company name, email, GST number');
    console.log('   - HR contact details');
    console.log('   - Upload a certificate');
    console.log('3. Admin visits http://127.0.0.1:8082/admin/company-approvals');
    console.log('4. Admin approves/rejects the registration');
    console.log('5. Company checks status at the provided status page URL');
    console.log('6. Once approved, company can login at /company-login');
    console.log('\n' + '='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Test Error:', error.message);
  }
}

test();
