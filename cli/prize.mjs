// Opens the prize of the game on the page: npm run prize -- https://oddeye-prize.NAME.workers.dev SITEKEY --write
// Without --write it only shows the change. "off --write" closes the prize again.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TURNSTILE = 'https://challenges.cloudflare.com';
const CLOSED = { script: "script-src 'self'", connect: '', types: "trusted-types 'none'" };

/** Returns the new text of token.js and game.html. */
export function change({ token, page }, api, sitekey) {
  const on = api !== null;
  const origin = on ? new URL(api).origin : '';
  if (on && !(origin.startsWith('https://') || new URL(api).hostname === 'localhost')) throw new Error('The address must start with https://');
  if (on && !/^[0-9A-Za-z_-]{10,60}$/.test(sitekey ?? '')) throw new Error('The Turnstile site key looks wrong.');
  const value = on ? `{ api: '${origin}', sitekey: '${sitekey}' }` : 'null';
  const policy = `default-src 'none'; ${CLOSED.script}${on ? ` ${TURNSTILE}` : ''}; ${on ? `connect-src ${origin}; frame-src ${TURNSTILE}; ` : ''}style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; ${on ? "trusted-types turnstile 'allow-duplicates'" : CLOSED.types}`;
  const next = { token: token.replace(/export const PRIZE = .*;/, `export const PRIZE = ${value};`), page: page.replace(/(http-equiv="Content-Security-Policy" content=")[^"]*/, `$1${policy}`) };
  if (!next.token.includes(`PRIZE = ${value};`) || !next.page.includes(policy)) throw new Error('A line that must change is missing.');
  return next;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [api, sitekey] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!api) { console.error('Use: npm run prize -- <server address> <Turnstile site key> --write'); process.exit(2); }
  const files = { token: new URL('../site/js/token.js', import.meta.url), page: new URL('../site/game.html', import.meta.url) };
  const next = change({ token: readFileSync(files.token, 'utf8'), page: readFileSync(files.page, 'utf8') }, api === 'off' ? null : api, sitekey);
  if (process.argv.includes('--write')) { for (const name of Object.keys(files)) writeFileSync(files[name], next[name]); console.log('Written: site/js/token.js, site/game.html'); }
  else console.log(next.token.match(/export const PRIZE.*/)[0], '\n', next.page.match(/Content-Security-Policy" content="([^"]*)/)[1]);
}
