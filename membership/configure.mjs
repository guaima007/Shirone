import { readFile } from 'node:fs/promises';

const originalPath = process.argv[2];
if (!originalPath) throw new Error('Provide the current Vercel configuration file');
const original = JSON.parse(await readFile(originalPath, 'utf8'));
if (original.proxy || !/^[a-zA-Z0-9_/-]+$/.test(original.outputDirectory ?? '')) {
  throw new Error('Expected a static build without an existing routing proxy');
}
const inject = 'node membership/inject.mjs ' + original.outputDirectory;
const config = {
  ...original,
  framework: null,
  installCommand: 'npm install --omit=dev',
  buildCommand: ['node membership/verify-config.mjs', original.buildCommand, inject].filter(Boolean).join(' && '),
  proxy: { entrypoint: 'membership/proxy.js' },
  headers: [
    ...(original.headers ?? []).map(rule => ({
      ...rule, headers: rule.headers.filter(header => header.key.toLowerCase() !== 'cache-control'),
    })).filter(rule => rule.headers.length),
    { source: '/(.*)', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
  ],
};
process.stdout.write(JSON.stringify(config, null, 2) + '\n');
