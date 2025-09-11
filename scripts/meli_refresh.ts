import 'dotenv/config';
import axios from 'axios';

const appId = process.env.MELI_APP_ID!;
const secret = process.env.MELI_APP_SECRET!;
const refresh = process.env.MELI_REFRESH_TOKEN!;

if (!refresh) {
  console.error('Defina MELI_REFRESH_TOKEN no .env');
  process.exit(1);
}

const params = new URLSearchParams({
  grant_type: 'refresh_token',
  client_id: appId,
  client_secret: secret,
  refresh_token: refresh
});

const { data } = await axios.post('https://api.mercadolibre.com/oauth/token', params, {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});

console.log('MELI_ACCESS_TOKEN=', data.access_token);
console.log('NOVO MELI_REFRESH_TOKEN (se vier)=', data.refresh_token);
console.log('EXPIRES_IN=', data.expires_in);
