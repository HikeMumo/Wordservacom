import { domainToASCII } from 'node:url';

export function normalizeDomain(input) {
  if (typeof input !== 'string') throw new TypeError('Enter a domain name.');
  const raw = input.trim().replace(/\.$/, '');
  if (!raw || raw.length > 253 || /[\s/:?#@]/.test(raw)) {
    throw new TypeError('Enter a valid domain name, such as example.com.');
  }
  const domain = domainToASCII(raw).toLowerCase();
  if (!domain || domain.length > 253 || !domain.includes('.')) {
    throw new TypeError('Enter a valid fully qualified domain name.');
  }
  const labels = domain.split('.');
  if (labels.some(label => !label || label.length > 63 ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) {
    throw new TypeError('That domain name is not valid.');
  }
  const tld = labels.at(-1);
  if (tld.length < 2 || !/^(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/.test(tld)) {
    throw new TypeError('Enter a valid domain extension.');
  }
  return domain;
}
