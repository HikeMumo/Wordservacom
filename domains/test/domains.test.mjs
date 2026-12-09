import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDomain } from '../providers/domain-name.mjs';
import { buildOpenSrsLookup, parseOpenSrsLookup, checkOpenSrsAvailability } from '../providers/opensrs.mjs';
import { checkCentralNicAvailability } from '../providers/centralnic.mjs';
import { checkDomainAvailability } from '../service.mjs';
import { handleDomainsApi } from '../routes.mjs';

test('normalizes valid domain names and internationalized labels', () => {
  assert.equal(normalizeDomain(' Example.COM '), 'example.com');
  assert.equal(normalizeDomain('münchen.de'), 'xn--mnchen-3ya.de');
});
test('rejects malformed domain names', () => {
  for (const value of ['', 'example', 'https://example.com', '-bad.com', 'bad..com', 'example.com:443']) {
    assert.throws(() => normalizeDomain(value));
  }
});
test('OpenSRS signs the exact Horizon XML body and parses status', () => {
  const request = buildOpenSrsLookup('example.com', 'sandbox-key');
  assert.match(request.xml, /<item key="action">LOOKUP<\/item>/);
  assert.match(request.xml, /<item key="no_cache">1<\/item>/);
  assert.match(request.signature, /^[a-f0-9]{32}$/);
  const response = `<OPS_envelope><item key="attributes"><dt_assoc><item key="status">available</item></dt_assoc></item><item key="response_code">210</item></OPS_envelope>`;
  assert.deepEqual(parseOpenSrsLookup(response), { status: 'available' });
  assert.deepEqual(parseOpenSrsLookup('<item key="status">taken</item><item key="response_code">211</item>'), { status: 'taken' });
  assert.throws(() => parseOpenSrsLookup('<item key="response_code">720</item>'));
});
test('OpenSRS reports missing credentials without contacting a provider', async () => {
  assert.deepEqual(await checkOpenSrsAvailability('example.com', {}, async () => { throw new Error('must not run'); }), { provider: 'opensrs', state: 'not_configured' });
});
test('CentralNic reports missing credentials without contacting a provider', async () => {
  assert.deepEqual(await checkCentralNicAvailability('example.com', {}, async () => { throw new Error('must not run'); }), { provider: 'centralnic', state: 'not_configured' });
});
test('CentralNic OT&E uses Basic auth and maps an availability response', async () => {
  let called = false;
  const result = await checkCentralNicAvailability('example.com', {
    CENTRALNIC_USERNAME: 'ote-user', CENTRALNIC_PASSWORD: 'ote-password'
  }, async (url, options) => {
    called = true;
    assert.equal(url, 'https://rest-ote.rrpproxy.net/v1/domain/example.com/availability');
    assert.equal(options.headers.Authorization, 'Basic ' + Buffer.from('ote-user:ote-password').toString('base64'));
    return { ok: true, json: async () => ({ code: 200, property: { available: true } }) };
  });
  assert.equal(called, true);
  assert.equal(result.status, 'available');
});
test('CentralNic never trusts an availability field inside a failed command envelope', async () => {
  await assert.rejects(
    checkCentralNicAvailability('example.com', {
      CENTRALNIC_USERNAME: 'ote-user', CENTRALNIC_PASSWORD: 'ote-password'
    }, async () => ({ ok: true, json: async () => ({ code: 401, property: { available: true } }) })),
    /did not complete/
  );
});
test('CentralNic maps an explicit taken result', async () => {
  const result = await checkCentralNicAvailability('example.com', {
    CENTRALNIC_USERNAME: 'ote-user', CENTRALNIC_PASSWORD: 'ote-password'
  }, async () => ({ ok: true, json: async () => ({ code: 200, property: { status: 'taken' } }) }));
  assert.equal(result.status, 'taken');
});
test('service never reports availability when no provider is configured', async () => {
  const result = await checkDomainAvailability('example.com', { env: {}, fetchImpl: async () => { throw new Error('must not run'); } });
  assert.equal(result.status, 'unverified');
  assert.equal(result.providers.length, 2);
});
test('API rejects unsupported methods and validates domain input', async () => {
  assert.equal((await handleDomainsApi({ method: 'GET', route: '/api/v1/domains/availability' })).status, 404);
  assert.equal((await handleDomainsApi({ method: 'POST', route: '/api/v1/domains/availability', input: { domain: 'bad' }, env: {} })).status, 400);
});
