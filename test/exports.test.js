import test from 'node:test';
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));

test('import exposes connect', async () => {
    const mod = await import('puppeteer-orbit');
    assert.strictEqual(typeof mod.connect, 'function');
});

test('require exposes connect', () => {
    const result = spawnSync(process.execPath, [
        '-e', "process.stdout.write(typeof require('puppeteer-orbit').connect)",
    ], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
    assert.strictEqual(result.status, 0, result.stderr);
    assert.strictEqual(result.stdout, 'function');
});

test('type declarations are present', () => {
    assert.ok(existsSync(new URL('../' + pkg.exports['.'].types, import.meta.url)));
});
