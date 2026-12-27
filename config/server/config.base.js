const path = require('path');

const kv_env = process.env.kv_env;
if (!kv_env) {
  throw new Error('The kv_env environment variable is required but was not specified.');
}

const config = {
  projectName: 'lighthouse-web',
  baseDir: path.join(__dirname, '../../'),
  proxy: {
    defaultTimeout: 10000,
  },
  securityHeaders: {
    'Content-Security-Policy':
      'frame-ancestors https://www.google.com https://fonts.googleapis.com https://fonts.gstatic.com https://khms0.googleapis.com https://maps.googleapis.com https://maps.gstatic.com',
    'X-XSS-Protection': '1;mode=block',
    'X-Frame-Options': 'deny',
  },
};

module.exports = config;
