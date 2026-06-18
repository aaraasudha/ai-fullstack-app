(async () => {
  const base = 'http://localhost:5000/api';

  const fetch = global.fetch || (await import('node-fetch')).default;

  const user = { name: 'Test User', email: 'testuser@example.com', password: 'testpass' };

  try {
    console.log('Registering user...');
    await fetch(`${base}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    }).then(r => r.text()).then(t => console.log('Register response:', t));
  } catch (e) {
    console.log('Register error (might already exist):', e.message);
  }

  console.log('Logging in...');
  const loginRes = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, password: user.password })
  });

  const loginJson = await loginRes.json();
  if (!loginRes.ok) {
    console.error('Login failed:', loginJson);
    process.exit(1);
  }

  const token = loginJson.token;
  console.log('Got token:', token ? token.slice(0, 20) + '...' : 'NONE');

  console.log('Submitting an issue...');
  const issuePayload = { title: 'Test issue from script', description: 'This is a test complaint', location: 'Testville', department: 'other' };
  const issueRes = await fetch(`${base}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify(issuePayload)
  });
  const issueJson = await issueRes.json();
  console.log('Issue create response:', issueJson);

  console.log('Fetching /issues/mine...');
  const mineRes = await fetch(`${base}/issues/mine`, {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const mineJson = await mineRes.json();
  console.log('My issues:', JSON.stringify(mineJson, null, 2));

  process.exit(0);
})();
