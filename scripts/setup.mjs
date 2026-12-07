import {mkdir, writeFile, readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {randomBytes, createHash} from 'node:crypto';
import {resolve} from 'node:path';

await mkdir('artifacts', {recursive: true});
async function run(script, args) {
  return new Promise((ok, fail) => {
    const proc = spawn(process.execPath, [script, ...args], {stdio: ['ignore', 'pipe', 'pipe']});
    let output = '';
    proc.stdout.on('data', chunk => {output += chunk; process.stdout.write(chunk);});
    proc.stderr.on('data', chunk => {output += chunk; process.stderr.write(chunk);});
    proc.on('error', fail);
    proc.on('exit', code => code === 0 ? ok(output) : fail(new Error(`Build failed: ${code}`)));
  });
}
const snark = resolve('node_modules/snarkjs/build/cli.cjs');
const circom = resolve('scripts/compile.mjs');
const version = await run(circom, ['--version']);
const compile = await run(circom, ['circuits/age.circom', '--r1cs', '--wasm', '--sym', '--O2', '-o', 'artifacts']);
await writeFile('artifacts/compile.txt', version + compile);
await run(snark, ['powersoftau', 'new', 'bn128', '14', 'artifacts/pot_0000.ptau']);
await run(snark, ['powersoftau', 'contribute', 'artifacts/pot_0000.ptau', 'artifacts/pot_0001.ptau', '--name=Local research contribution', '-e=' + randomBytes(48).toString('hex')]);
await run(snark, ['powersoftau', 'prepare', 'phase2', 'artifacts/pot_0001.ptau', 'artifacts/pot_final.ptau']);
await run(snark, ['groth16', 'setup', 'artifacts/age.r1cs', 'artifacts/pot_final.ptau', 'artifacts/age_0000.zkey']);
await run(snark, ['zkey', 'contribute', 'artifacts/age_0000.zkey', 'artifacts/age_final.zkey', '--name=Local circuit contribution', '-e=' + randomBytes(48).toString('hex')]);
await run(snark, ['zkey', 'verify', 'artifacts/age.r1cs', 'artifacts/pot_final.ptau', 'artifacts/age_final.zkey']);
await run(snark, ['zkey', 'export', 'verificationkey', 'artifacts/age_final.zkey', 'artifacts/verification_key.json']);
const files = ['circuits/age.circom', 'artifacts/age.r1cs', 'artifacts/age_js/age.wasm', 'artifacts/age_final.zkey', 'artifacts/verification_key.json'];
const hashes = {};
for (const file of files) hashes[file] = createHash('sha256').update(await readFile(file)).digest('hex');
await writeFile('artifacts/manifest.json', JSON.stringify({compiler: version.trim(), setup: 'Local single-operator experimental setup; not a production ceremony', hashes}, null, 2));
