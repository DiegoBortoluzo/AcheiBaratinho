import 'dotenv/config';

const appId = process.env.MELI_APP_ID;
const redirect = process.env.MELI_REDIRECT_URL;
const site = (process.env.MELI_SITE_ID || 'MLB').toUpperCase();

if (!appId || !redirect) {
  console.error('Defina MELI_APP_ID e MELI_REDIRECT_URL no .env');
  process.exit(1);
}

const AUTH_HOST_BY_SITE: Record<string, string> = {
  MLA: 'https://auth.mercadolibre.com.ar',
  MLB: 'https://auth.mercadolivre.com.br',
  MLC: 'https://auth.mercadolibre.cl',
  MCO: 'https://auth.mercadolibre.com.co',
  MLM: 'https://auth.mercadolibre.com.mx',
  MLU: 'https://auth.mercadolibre.com.uy',
  MLV: 'https://auth.mercadolibre.com.ve',
  MPE: 'https://auth.mercadolibre.com.pe',
};

const base = AUTH_HOST_BY_SITE[site] || 'https://auth.mercadolibre.com.ar';
const url = `${base}/authorization?response_type=code&client_id=${encodeURIComponent(appId)}&redirect_uri=${encodeURIComponent(redirect)}`;

console.log('Abra no navegador e autorize:');
console.log(url);
