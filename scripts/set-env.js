const fs = require('fs');
const path = require('path');

const ENV_MAP = {
  local: '.env.local',
  uat: '.env.uat',
  prod: '.env.production',
  production: '.env.production',
};

const arg = (process.argv[2] || '').trim().toLowerCase();
const sourceFileName = ENV_MAP[arg];

if (!sourceFileName) {
  console.error(
    'Usage: node scripts/set-env.js <local|uat|prod>\n' +
      'Examples:\n' +
      '  npm run env:local\n' +
      '  npm run env:uat\n' +
      '  npm run env:prod',
  );
  process.exit(1);
}

const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, sourceFileName);
const targetPath = path.join(rootDir, '.env');

if (!fs.existsSync(sourcePath)) {
  console.error(`Environment file not found: ${sourcePath}`);
  process.exit(1);
}

const content = fs.readFileSync(sourcePath, 'utf8');
fs.writeFileSync(targetPath, content, 'utf8');

console.log(`[env] Switched active .env -> ${sourceFileName}`);
for (const line of content.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    console.log(`  ${trimmed}`);
  }
}
