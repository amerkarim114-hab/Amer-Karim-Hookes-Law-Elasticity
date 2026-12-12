import { createInterface } from 'node:readline';
import { calculate } from './core.mjs';

const items = process.argv.slice(2);
const numeric = /^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;
const readNumber = token => numeric.test(token) ? Number(token) : NaN;
const lines = items.length ? [items.join(' ')] : createInterface({ input: process.stdin });
for await (const line of lines) {
  if (!line.trim()) continue;
  const [mode, ...values] = line.trim().split(/\s+/);
  try {
    console.log('OK', ...calculate(mode, values.map(readNumber)));
  } catch (error) {
    console.log('ERROR', error.message);
  }
}
