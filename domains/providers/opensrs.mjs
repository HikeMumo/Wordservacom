import { createHash } from 'node:crypto';

const HORIZON_URL = 'https://horizon.opensrs.net:55443';

function md5(value) {
  return createHash('md5').update(value, 'utf8').digest('hex');
}

export function buildOpenSrsLookup(domain, apiKey) {
  const xml = `<?xml version='1.0' encoding="UTF-8" standalone="no" ?>
<!DOCTYPE OPS_envelope SYSTEM 'ops.dtd'>
<OPS_envelope>
  <header><version>0.9</version></header>
  <body><data_block><dt_assoc>
    <item key="protocol">XCP</item>
    <item key="action">LOOKUP</item>
    <item key="object">DOMAIN</item>
    <item key="attributes"><dt_assoc>
      <item key="domain">${domain}</item>
      <item key="no_cache">1</item>
    </dt_assoc></item>
  </dt_assoc></data_block></body>
</OPS_envelope>`;
  const signature = md5(md5(xml + apiKey) + apiKey);
  return { xml, signature };
}

function xmlValue(xml, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xml.match(new RegExp(`<item\\\\s+key=["']${escaped}["']\\\\s*>([\\\\s\\\\S]*?)<\\\\/item>`, 'i'));
  return match ? match[1].trim().replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>') : null;
}

export function parseOpenSrsLookup(xml) {
  const responseCode = Number(xmlValue(xml, 'response_code'));
  const status = (xmlValue(xml, 'status') || '').toLowerCase();
  if (status === 'available' || responseCode === 210) return { status: 'available' };
  if (status === 'taken' || responseCode === 211) return { status: 'taken' };
  if (responseCode === 720) throw new Error('OpenSRS registry lookup is temporarily unavailable.');
  throw new Error('OpenSRS returned an unrecognized availability response.');
}

export async function checkOpenSrsAvailability(domain, env = process.env, fetchImpl = fetch) {
  const username = env.OPENSRS_USERNAME;
  const apiKey = env.OPENSRS_API_KEY;
  if (!username || !apiKey) return { provider: 'opensrs', state: 'not_configured' };
  const { xml, signature } = buildOpenSrsLookup(domain, apiKey);
  const response = await fetchImpl(HORIZON_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml', 'X-Username': username, 'X-Signature': signature },
    body: xml,
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('OpenSRS Horizon request failed (' + response.status + ').');
  return { provider: 'opensrs', state: 'checked', ...parseOpenSrsLookup(await response.text()) };
}
