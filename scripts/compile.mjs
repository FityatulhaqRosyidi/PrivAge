import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const {CircomRunner, bindings} = require('circom2');
// Preserve POSIX-style paths for the WASI compiler, including on Windows.
const compiler = new CircomRunner({args: process.argv.slice(2), env: process.env,
  preopens: {'.': process.cwd()}, bindings: {...bindings, fs, path}});
await compiler.execute(fs.readFileSync(require.resolve('circom2/circom.wasm')));
