#!/usr/bin/env node
// Same check as the site, as JSON. For scripts and AI agents.
// Usage: node cli/scan.mjs <base|ethereum|bnb> <address>
// Exit code: 0 no risk found, 1 risk found, 2 the check failed.
import { scan } from '../site/js/scan.js';
import { toProblem, toReport } from './report.mjs';

const [chain, address] = process.argv.slice(2);
try {
  const result = await scan(chain, address);
  console.log(JSON.stringify(toReport(result), null, 2));
  process.exitCode = result.risks.length ? 1 : 0;
} catch (error) {
  console.error(JSON.stringify(toProblem(error)));
  process.exitCode = 2;
}
