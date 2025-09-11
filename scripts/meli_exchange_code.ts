import 'dotenv/config';
import axios from 'axios';

const appId = process.env.MELI_APP_ID!;
const secret = process.env.MELI_APP_SECRET!;
const redirect = process.env.MELI_REDIRECT_URL!;
const args = process.argv.slice(2).filter(a => a !== '--');
const code = args[0] || process.env.MELI_CODE;

if (!code) {
  console.error('Uso: npm run meli:exchange -- <CODE>');
  process.exit(1);
}

const params = new URLSearchParams({
  grant_type: 'authorization_code',
  client_id: appId,
  client_secret: secret,
  code,
  redirect_uri: redirect
});

const { data } = await axios.post('https://api.mercadolibre.com/oauth/token', params, {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});

console.log('MELI_ACCESS_TOKEN=', data.access_token);
console.log('MELI_REFRESH_TOKEN=', data.refresh_token);
console.log('EXPIRES_IN=', data.expires_in);
