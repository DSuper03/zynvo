const { spawnSync } = require('node:child_process');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env.cf') });

const requiredBuildVariables = [
  'BACKEND_BASE_URL',
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
];
const missing = requiredBuildVariables.filter(
  (name) => !process.env[name]?.trim(),
);
if (missing.length > 0) {
  console.error(
    `Cloudflare build stopped: set ${missing.join(', ')} in .env.cf first.`,
  );
  process.exit(1);
}

const cli = path.resolve(
  process.cwd(),
  'node_modules/@opennextjs/cloudflare/dist/cli/index.js',
);
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
