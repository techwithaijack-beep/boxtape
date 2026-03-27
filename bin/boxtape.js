#!/usr/bin/env node
import { suggestFromPhrase } from '../src/boxtape.js';
const args = process.argv.slice(2);
const get = (flag, fallback = null) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : fallback; };
const file = args[0] || get('--file');
const page = Number(get('--page', 1));
const phrase = get('--text');
if (!file || !phrase) {
  console.error('Usage: boxtape <report.json> --page 1 --text "Executive Summary"');
  process.exit(1);
}
console.log(JSON.stringify(suggestFromPhrase(file, page, phrase), null, 2));
