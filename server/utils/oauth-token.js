const https = require('https');

const axios = require('axios');
const querystring = require('querystring');

const logger = require('./logger')(__filename);
const { cache, redlock } = require('./cache');
const config = require(`../../config/server/config.${process.env.kv_env}`);
const { SSO_TOKEN_CACHE_KEY } = require('./const');

const { url, client_id, client_secret } = config.OAuthClient;

async function acquireToken() {
  async function fetch() {
    let access_token = await cache.get(SSO_TOKEN_CACHE_KEY);
    if (access_token) return access_token;
    const data = querystring.stringify({
      client_id,
      client_secret,
      grant_type: 'client_credentials',
    });
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    });
    logger.info(`got access token ${response.data.access_token}`);
    cache.set(
      SSO_TOKEN_CACHE_KEY,
      response.data.access_token,
      'EX',
      response.data.expires_in - 100,
    );
    return response.data.access_token;
  }
  // using redis distributed lock to avoid repeated requests.
  const resource = 'sso:token:lock';
  const ttl = 3000;
  const lock = await redlock.lock(resource, ttl);
  const access_token = await fetch();
  try {
    await lock.unlock();
  } catch (e) {
    logger.error(e);
  }
  return access_token;
}

async function getAuthenticationHeader() {
  const merakiKey = config.merakiKey;
  let access_token = await cache.get(SSO_TOKEN_CACHE_KEY);
  if (!access_token) {
    logger.info(`token ${access_token} expired, try to acquire a new one`);
    access_token = await acquireToken();
  }
  return {
    Authorization: `Bearer ${access_token}`,
    'Meraki-Authorization': `Bearer ${merakiKey}`,
  };
}

setImmediate(getAuthenticationHeader);

module.exports = getAuthenticationHeader;
