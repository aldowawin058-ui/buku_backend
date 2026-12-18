require('dotenv').config({ quiet: true });
const app = require('./src/index.js');
const server = app.listen(3055, async () => {
  const r = await fetch('http://localhost:3055/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@bukuku.com', password: 'admin123' }),
  });
  const d = await r.json();
  console.log('STATUS:', r.status, d.user ? 'login OK, role ' + d.user.role : d);
  server.close();
  process.exit();
});
