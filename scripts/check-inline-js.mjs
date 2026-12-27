import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync('Index.html', 'utf8');
const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
let checked = 0;
for (const [index, match] of tags.entries()) {
  const attrs = match[1] || '';
  const source = match[2] || '';
  if (/\bsrc\s*=/i.test(attrs) || !source.trim()) continue;
  const type = (attrs.match(/\btype\s*=\s*["']([^"']+)["']/i) || [])[1] || 'text/javascript';
  if (!/^(text|application)\/(javascript|ecmascript)$/i.test(type) && type !== 'module') continue;
  try {
    new vm.Script(source, { filename: 'Index.html:inline-script-' + (index + 1) + '.js' });
    checked++;
  } catch (error) {
    console.error('Inline script ' + (index + 1) + ' failed syntax check: ' + error.message);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log('Checked ' + checked + ' inline JavaScript blocks in Index.html.');
