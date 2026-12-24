// Lists the claims that wait, with warnings, so that a person can decide. It changes nothing and sends nothing.
//   npx wrangler d1 export oddeye-prize --remote --output=prize.sql
//   node rewards/review.mjs prize.sql            shows the list
//   node rewards/review.mjs prize.sql --income=40 --price=0.000004   address,amount for the claims without a warning.
//   income: US dollars that the project got from trades this week. price: US dollars for one ODDEYE.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { prizeOf } from '../site/js/game/luck.js';
import { judge } from '../site/js/game/sim.js';
import { ageOf, poolOf, share, warnings } from './rules.mjs';

export function review(db, now = Date.now()) {
  const claims = db.prepare("SELECT c.*, p.created FROM claims c JOIN players p ON p.id = c.player WHERE c.state = 'waiting' ORDER BY c.at").all();
  return claims.map((claim) => {
    const throws = db.prepare('SELECT * FROM throws WHERE player = ? AND at <= ?').all(claim.player, claim.at);
    const networks = [...new Set(throws.map((t) => t.network))];
    const others = networks.length === 0 ? 0 : db.prepare(`SELECT COUNT(DISTINCT t.player) AS n FROM throws t JOIN claims c ON c.player = t.player WHERE t.player <> ? AND t.network IN (${networks.map(() => '?').join()})`).get(claim.player, ...networks).n;
    const facts = {
      throws: throws.length, networks: networks.length, pulls: new Set(throws.map((t) => `${t.back},${t.down}`)).size,
      hours: new Set(throws.map((t) => Math.floor(t.at / 3600000) % 24)).size, days: ageOf(claim.created, now), sameNetwork: others,
    };
    // Flies every saved throw again. A difference means that somebody changed the database.
    const changed = throws.some((t) => judge({ seed: t.seed, level: t.level, pull: { back: t.back, down: t.down } }).coins !== t.coins);
    // The throws since the last claim must explain the coins. Old throws are deleted, so a very slow player gets this warning too and a person decides.
    const before = db.prepare('SELECT MAX(at) AS at FROM claims WHERE player = ? AND at < ?').get(claim.player, claim.at).at ?? -1;
    const proven = throws.filter((t) => t.at > before).reduce((sum, t) => sum + prizeOf(t.seed), 0);
    const doubts = [...(changed ? ['the saved throws do not match the rules'] : []), ...(proven < claim.coins ? [`the saved throws explain only ${proven} of ${claim.coins} coins`] : [])];
    return { ref: claim.ref, address: claim.address, coins: claim.coins, ...facts, warnings: [...warnings(facts), ...doubts] };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(process.argv[2], 'utf8'));
  const list = review(db);
  const number = (name) => { const text = process.argv.find((a) => a.startsWith(`--${name}=`)); return text ? Number(text.slice(name.length + 3)) : null; };
  const [income, price] = [number('income'), number('price')];
  if (income !== null || price !== null) {
    const rows = share(list.filter((c) => c.warnings.length === 0), poolOf(income ?? NaN, price ?? NaN), price);
    process.stdout.write(`${rows.map((c) => `${c.address},${c.amount}`).join('\n')}\n`);
  }
  else console.table(list.map(({ ref, ...c }) => ({ ...c, ref: ref.slice(0, 8), warnings: c.warnings.join('; ') || 'none' })));
}
