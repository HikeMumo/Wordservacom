import { normalizeDomain } from './providers/domain-name.mjs';
import { checkOpenSrsAvailability } from './providers/opensrs.mjs';
import { checkCentralNicAvailability } from './providers/centralnic.mjs';

export async function checkDomainAvailability(input, options = {}) {
  const domain = normalizeDomain(input);
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const [opensrs, centralnic] = await Promise.allSettled([
    checkOpenSrsAvailability(domain, env, fetchImpl),
    checkCentralNicAvailability(domain, env, fetchImpl)
  ]);
  const providers = [
    opensrs.status === 'fulfilled' ? opensrs.value : {
      provider: 'opensrs', state: 'error', message: 'OpenSRS could not complete the lookup.'
    },
    centralnic.status === 'fulfilled' ? centralnic.value : {
      provider: 'centralnic', state: 'error', message: 'CentralNic could not complete the lookup.'
    }
  ];
  const checked = providers.filter(item => item.state === 'checked');
  if (!checked.length) {
    const configured = providers.some(item => item.state === 'error');
    return {
      domain,
      status: 'unverified',
      providers,
      error: configured
        ? 'No registrar returned a verified availability result. Please try again.'
        : 'Domain availability is not connected yet. Registrar sandbox credentials are required.'
    };
  }
  const states = new Set(checked.map(item => item.status));
  return {
    domain,
    status: states.size === 1 ? checked[0].status : 'conflicting',
    providers
  };
}
