import 'dotenv/config';
import axios from 'axios';

async function run() {
  const token = process.env.MELI_ACCESS_TOKEN;
  if (!token) { console.error('Faltou MELI_ACCESS_TOKEN no .env'); process.exit(1); }

  const headers = { Authorization: `Bearer ${token}` };

  // 1) Checa o token
  try {
    const me = await axios.get('https://api.mercadolibre.com/users/me', { headers });
    console.log('users/me OK:', me.status, me.data.id, me.data.nickname);
  } catch (e: any) {
    console.error('users/me FAIL:', e.response?.status, e.response?.data || String(e));
  }

  // 2) Tenta search com header
  try {
    const r = await axios.get('https://api.mercadolibre.com/sites/MLB/search?q=tenis', { headers });
    console.log('search header OK:', r.status, Array.isArray(r.data?.results) ? r.data.results.length : null);
  } catch (e: any) {
    console.error('search header FAIL:', e.response?.status, e.response?.data || String(e));
  }

  // 3) Tenta search com token no query param (fallback)
  try {
    const r = await axios.get(`https://api.mercadolibre.com/sites/MLB/search?q=tenis&access_token=${encodeURIComponent(token)}`);
    console.log('search query-token OK:', r.status, Array.isArray(r.data?.results) ? r.data.results.length : null);
  } catch (e: any) {
    console.error('search query-token FAIL:', e.response?.status, e.response?.data || String(e));
  }
}

run();

