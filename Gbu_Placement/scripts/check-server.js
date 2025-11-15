// Lightweight script to check backend availability
// Usage: node ./scripts/check-server.js
const url = process.env.URL || 'http://127.0.0.1:5000/api/test';

(async () => {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' } });
    const text = await res.text();
    console.log('STATUS', res.status);
    console.log('BODY', text);
    process.exit(res.ok ? 0 : 2);
  } catch (err) {
    console.error('CONNECT ERROR', err && err.message ? err.message : err);
    process.exit(3);
  }
})();
