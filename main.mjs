// Authored by Denireng (make.fun entry) — fastest nested JSON flattener to dotted CSV.
// Reads /input/<id>.in (JSON array of objects) -> writes /output/<id>.out (CSV).
// Falls back to stdin -> stdout when no /input/*.in files exist (public sample mode).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

const NEEDS_QUOTE = /[",\r\n]/;

function flattenInto(obj, prefix, out, cols) {
  for (const key in obj) {
    const val = obj[key];
    const path = prefix ? prefix + '.' + key : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      flattenInto(val, path, out, cols); // nested plain object: recurse (empty object adds no column)
    } else {
      out[path] = val;
      cols.add(path);
    }
  }
}

function cell(val) {
  if (val === null || val === undefined) return '';
  const t = typeof val;
  let s;
  if (t === 'string') s = val;
  else if (t === 'number' || t === 'boolean') s = String(val);
  else s = JSON.stringify(val); // arrays as compact JSON
  return NEEDS_QUOTE.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

function convert(text) {
  const data = JSON.parse(text);
  const rows = Array.isArray(data) ? data : [data];
  const cols = new Set();
  const flat = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const out = Object.create(null);
    const row = rows[i];
    if (row !== null && typeof row === 'object' && !Array.isArray(row)) flattenInto(row, '', out, cols);
    flat[i] = out;
  }
  const header = [...cols].sort(); // lexicographic (UTF-16 code-unit order)
  const lines = new Array(rows.length + 1);
  lines[0] = header.map(cell).join(',');
  const n = header.length;
  for (let i = 0; i < rows.length; i++) {
    const out = flat[i];
    const parts = new Array(n);
    for (let j = 0; j < n; j++) parts[j] = cell(out[header[j]]);
    lines[i + 1] = parts.join(',');
  }
  return lines.join('\n') + '\n';
}

const inputDir = process.env.INPUT_DIR || '/input';
const outputDir = process.env.OUTPUT_DIR || '/output';
let files = [];
try { files = readdirSync(inputDir).filter(f => f.endsWith('.in')); } catch { /* no /input: sample mode */ }

if (files.length) {
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  for (const f of files) {
    const csv = convert(readFileSync(inputDir + '/' + f, 'utf8'));
    writeFileSync(outputDir + '/' + f.slice(0, -3) + '.out', csv);
  }
} else if (process.argv[2]) {
  process.stdout.write(convert(readFileSync(process.argv[2], 'utf8')));
} else if (!process.stdin.isTTY) {
  process.stdout.write(convert(readFileSync(0, 'utf8')));
}
