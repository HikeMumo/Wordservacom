import { checkDomainAvailability } from './service.mjs';

function json(status, payload) {
  return {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' },
    body: JSON.stringify(payload)
  };
}

export async function handleDomainsApi({ method, route, input, env = process.env, fetchImpl = fetch }) {
  if (method !== 'POST' || route !== '/api/v1/domains/availability') {
    return json(404, { error: 'Not found.' });
  }
  try {
    const result = await checkDomainAvailability(input?.domain, { env, fetchImpl });
    if (result.status === 'unverified') return json(503, result);
    return json(200, result);
  } catch (error) {
    if (error instanceof TypeError) return json(400, { error: error.message });
    return json(502, { error: 'Domain availability could not be checked. Please try again.' });
  }
}
