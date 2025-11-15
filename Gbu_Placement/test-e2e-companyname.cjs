const http = require('http');

const rand = Math.floor(Math.random() * 1000000);
const testEmail = `e2e_company_${rand}@test.com`;
const testPassword = 'E2EPass123!';
const testCompany = `E2ECompany${rand}`;

function post(path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(body); } catch (e) { parsed = body; }
        resolve({ status: res.statusCode, body: parsed });
      });
    });

    req.on('error', (e) => reject(e));
    req.write(postData);
    req.end();
  });
}

(async () => {
  try {
    console.log('Registering company:', testCompany, testEmail);
    const reg = await post('/api/company/register', {
      name: testCompany,
      email: testEmail,
      contact_person: 'E2E Person',
      phone: '9990001112',
      required_course: 'CSE',
      min_year: '2',
      password: testPassword
    });
    console.log('Register response status:', reg.status);
    console.log('Register response body:', reg.body);

    console.log('\nNow logging in (including companyName in payload)...');
    const loginPayload = {
      email: testEmail,
      password: testPassword,
      userType: 'company',
      companyName: testCompany
    };
    const login = await post('/api/login', loginPayload);
    console.log('Login response status:', login.status);
    console.log('Login response body:', login.body);

    if (login.status === 200) {
      console.log('\nE2E test passed: login successful');
    } else {
      console.log('\nE2E test failed: login unsuccessful');
    }
  } catch (e) {
    console.error('Error during E2E test:', e);
  }
})();
