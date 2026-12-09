import {createInterface} from 'node:readline';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const runtimeFile = name => resolve(process.env.PRIVAGE_RUNTIME_DIR || resolve(ROOT, 'runtime'), name);

export async function writeJson(path, value) {
  await mkdir(dirname(path), {recursive: true});
  await writeFile(path, JSON.stringify(value, null, 2) + '\n');
}

// Paste one-line JSON, or explicitly enter @path/to/file.json.
export async function readJson(input) {
  if (!input) throw new Error('Masukkan JSON satu baris atau @path/berkas.json.');
  const text = input.startsWith('@')
    ? await readFile(resolve(ROOT, input.slice(1).replace(/^"(.*)"$/, '$1')), 'utf8')
    : input;
  if (Buffer.byteLength(text) > 65536) throw new Error('JSON melebihi 64 KiB.');
  return JSON.parse(text.replace(/^\uFEFF/, ''));
}

export async function runCli(name, help, commands) {
  const lines = createInterface({input: process.stdin, crlfDelay: Infinity});
  const prompt = () => {if (process.stdin.isTTY) process.stdout.write(`${name}> `);};
  console.log(help);
  prompt();
  try {
    for await (const line of lines) {
      const [, command, argument = ''] = /^(\S+)(?:\s+(.*))?$/.exec(line.trim()) ?? [];
      if (command === 'exit') break;
      try {
        if (command === 'help') console.log(help);
        else if (command) {
          if (!Object.hasOwn(commands, command)) throw new Error('Perintah tidak dikenal. Ketik help.');
          await commands[command](argument);
        }
      } catch (error) { console.error(`GAGAL: ${error.message}`); }
      prompt();
    }
  } finally { lines.close(); }
}
