import crypto from 'node:crypto';

export function fingerprintFromUrl(prefix: string, url: string) {
  const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
  return `${prefix}:${hash}`;
}