(async () => {
  const base = 'http://127.0.0.1:5000';
  try {
    console.log('GET /api/health');
    const h = await fetch(base + '/api/health');
    console.log('status', h.status);
    const ht = await h.text();
    console.log('body:', ht.slice(0, 4000));
  } catch (e) {
    console.error('health error', e && e.message ? e.message : e);
  }

  try {
    console.log('\nPOST /api/register');
    const payload = {
      name: 'Check Pilot',
      email: 'checkpilot+copilot@example.com',
      password: 'Password123!',
      college: 'Test College'
    };
    const r = await fetch(base + '/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    console.log('status', r.status);
    const txt = await r.text();
    console.log('body:', txt.slice(0, 8000));
  } catch (e) {
    console.error('register error', e && e.message ? e.message : e);
  }
})();
