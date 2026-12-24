// Answers the question in the page title from the findings. Returns { id, ways }.
const WAYS = Object.freeze({ pauseFound: 'pause', blockFound: 'block', upgradeable: 'replace', upgradeableHidden: 'replace' });
const CLEAR = ['pauseMissing', 'blockMissing', 'notUpgradeable'];

export function verdict({ good, risks }) {
  const has = (notes, id) => notes.some((n) => n.id === id);
  const ways = risks.map((n) => WAYS[n.id]).filter(Boolean);
  if (has(risks, 'cannotSell')) return { id: 'trap', ways };
  if (ways.length) return { id: 'ways', ways };
  const clear = CLEAR.every((id) => has(good, id)) && !has(risks, 'rolesFound');
  if (!clear) return { id: 'open', ways };
  return { id: has(good, 'canSell') ? 'clear' : 'untested', ways };
}
