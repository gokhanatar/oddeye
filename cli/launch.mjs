#!/usr/bin/env node
// Launch day. Checks the new token against our promises, then puts its address on the site.
// Usage: node cli/launch.mjs <address>          check only
//        node cli/launch.mjs <address> --write  check, then write the address into the files
import { readFile, writeFile } from 'node:fs/promises';
import { isAddress } from '../site/js/decode.js';
import { scan } from '../site/js/scan.js';
import { LANGS, format, paperOf } from '../site/js/i18n.js';
import { checkLaunch } from './launch-check.mjs';

const [address = '', flag] = process.argv.slice(2);
const stop = (message, code = 1) => { console.error(message); process.exit(code); };
if (!isAddress(address)) stop('Usage: node cli/launch.mjs <address> [--write]', 2);

const response = await fetch(`https://www.clanker.world/api/tokens?q=${address}`, { signal: AbortSignal.timeout(20_000) });
if (!response.ok) stop(`clanker.world answered HTTP ${response.status}. Try again in a minute.`, 2);
const token = (await response.json()).data?.find((item) => item.contract_address.toLowerCase() === address.toLowerCase());
if (!token) stop('clanker.world does not know this address yet. Check the address, or wait a minute.', 2);

const report = checkLaunch(token, await scan('base', address));
for (const { rule, pass } of report.rules) console.log(`${pass ? 'OK  ' : 'FAIL'} ${rule}`);
console.log(`Income goes to: ${report.recipients.join(', ') || 'unknown'}\nLaunch transaction: https://basescan.org/tx/${report.launchTx}`);
if (!report.ok) stop('Stop. Do not announce this token. It does not match what the site promises.');
if (flag !== '--write') process.exit(0);

const root = new URL('../', import.meta.url);
const change = async (path, pattern, text) => {
  const file = new URL(path, root);
  const before = await readFile(file, 'utf8');
  if (!pattern.test(before)) stop(`Could not find the place to change in ${path}.`);
  await writeFile(file, before.replace(pattern, text));
  console.log(`Changed ${path}`);
};
const status = /<!--status-->.*?<!--\/status-->/s;
await change('site/js/token.js', /TOKEN_ADDRESS = .*;/, `TOKEN_ADDRESS = '${token.contract_address}';`);
for (const lang of Object.keys(LANGS)) {
  const { default: texts } = await import(`../site/locales/${lang}.js`);
  await change(`site/${paperOf(lang)}`, status, `<!--status-->${format(texts, lang, 'paper.live', { address: token.contract_address })}<!--/status-->`);
}
await change('README.md', status, `<!--status-->The ODDEYE token is live on Base. The only real address: \`${token.contract_address}\`<!--/status-->`);
