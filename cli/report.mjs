// Turns a scan result into plain JSON. The command line and the MCP server both use it.
import { t } from '../site/js/i18n.js';

const explain = (list) => list.map(({ id, values }) => ({ id, text: t(`notes.${id}`, values), ...values }));

export const toReport = (r) => ({
  ...r,
  supply: String(r.supply),
  burned: r.burned === null ? null : String(r.burned),
  good: explain(r.good), risks: explain(r.risks), unknown: explain(r.unknown),
});

export const toProblem = (error) => ({ error: error.code ?? 'unexpected', message: error.code ? t(`errors.${error.code}`) : error.message });
