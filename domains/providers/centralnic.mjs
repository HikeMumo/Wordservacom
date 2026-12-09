const OTE_BASE_URL = 'https://rest-ote.rrpproxy.net/v1';

function normalizeCentralNicAvailability(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('CentralNic returned an invalid response.');
  }
  if (payload.code !== undefined && Number(payload.code) !== 200) {
    throw new Error('CentralNic did not complete the availability command.');
  }
  const property = payload.property;
  const value = property?.available ??
    property?.availability ??
    property?.status ??
    payload.available ??
    payload.availability ??
    payload.status;
  if (value === true || String(value).toLowerCase() === 'available' || String(value) === '1') return 'available';
  if (value === false || String(value).toLowerCase() === 'unavailable' ||
      String(value).toLowerCase() === 'not available' || String(value).toLowerCase() === 'taken' ||
      String(value) === '0') return 'taken';
  throw new Error('CentralNic returned an unrecognized availability response.');
}

export async function checkCentralNicAvailability(domain, env = process.env, fetchImpl = fetch) {
  const username = env.CENTRALNIC_USERNAME;
  const password = env.CENTRALNIC_PASSWORD;
  if (!username || !password) return { provider: 'centralnic', state: 'not_configured' };
  const authorization = 'Basic ' + Buffer.from(username + ':' + password).toString('base64');
  const response = await fetchImpl(OTE_BASE_URL + '/domain/' + encodeURIComponent(domain) + '/availability', {
    method: 'GET',
    headers: { Authorization: authorization, Accept: 'application/json' },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('CentralNic OT&E request failed (' + response.status + ').');
  const payload = await response.json();
  return { provider: 'centralnic', state: 'checked', status: normalizeCentralNicAvailability(payload) };
}
