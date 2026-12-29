const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const ENV_FILES = {
  local: '.env.local',
  uat: '.env.uat',
  prod: '.env.production',
  production: '.env.production',
};

module.exports = function (api) {
  const requestedEnv = (process.env.APP_ENV || '').trim().toLowerCase();
  const envFileName = ENV_FILES[requestedEnv] || '.env';
  const envPath = path.resolve(__dirname, envFileName);

  // Invalidate Babel cache whenever APP_ENV or the active env file changes
  api.cache.using(() => {
    const fileContent = fs.existsSync(envPath)
      ? fs.readFileSync(envPath, 'utf8')
      : '';
    return `${requestedEnv}:${fileContent}`;
  });

  if (fs.existsSync(envPath)) {
    const parsed = dotenv.parse(fs.readFileSync(envPath, 'utf8'));
    for (const [key, value] of Object.entries(parsed)) {
      if (key === 'APP_ENV' && requestedEnv) {
        process.env[key] = requestedEnv;
      } else {
        process.env[key] = value;
      }
    }
  }

  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: [
      [
        'transform-inline-environment-variables',
        {
          include: ['APP_ENV', 'API_BASE_URL', 'TRANSPORT_BASE_URL'],
        },
      ],
    ],
  };
};
