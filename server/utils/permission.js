const https = require('https');

const axios = require('axios');

const logger = require('./logger')(__filename);
const getAuthenticationHeader = require('./oauth-token');
const { cache } = require('./cache');

const { projectName, RBAC } = require(`../../config/server/config.${process.env.kv_env}`);

async function fetchUserPermissions(corpID) {
  const params = { service: projectName, user_name: corpID };
  const authHeader = await getAuthenticationHeader();
  try {
    const res = await axios.get(RBAC.perm_url, {
      headers: authHeader,
      params,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    });
    const data = res.data.filter((i) => i.status === 'Active');
    cache.set(`perm:${corpID}`, JSON.stringify(data), 'EX', 24 * 60 * 60);
    logger.info(`got user ${corpID} permissions: ${data.map((i) => i.name)}`);
    return data;
  } catch (e) {
    if (e.response) {
      let res = e.response;
      const level = res.status >= 500 ? 'warn' : 'info';
      logger.log({
        level,
        message: `get user permission failed.
    request: ${e.config.method} ${e.config.url}, headers: ${JSON.stringify(authHeader)}
    response: ${res.status} ${JSON.stringify(res.data)}`,
      });
      throw e;
    } else if (e.request) {
      logger.error(`RBAC connection failed.
    request: ${e.config.method} ${e.config.url}, headers: ${JSON.stringify(authHeader)}`);
      throw e;
    } else {
      logger.error(e.message);
      throw e;
    }
  }
}

async function fetchUserRoles(corpID) {
  const params = { user_name: corpID };
  const authHeader = await getAuthenticationHeader();
  try {
    const res = await axios.get(RBAC.role_url, {
      headers: authHeader,
      params,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    });
    const data = res.data.roles
      .filter((item) => item.name.split(':')[0] === projectName)
      .map((item) => {
        item.name = item.name.split(':')[1];
        return item;
      });
    cache.set(`role:${corpID}`, JSON.stringify(data), 'EX', 24 * 60 * 60);
    logger.info(`got user ${corpID} roles: ${data.map((i) => i.name)}`);
    return data;
  } catch (e) {
    if (e.response) {
      let res = e.response;
      const level = res.status >= 500 ? 'warn' : 'info';
      logger.log({
        level,
        message: `get user role failed.
    request: ${e.config.method} ${e.config.url}, headers: ${JSON.stringify(authHeader)}
    response: ${res.status} ${JSON.stringify(res.data)}`,
      });
      throw e;
    } else if (e.request) {
      logger.error(`RBAC connection failed.
    request: ${e.config.method} ${e.config.url}, headers: ${JSON.stringify(authHeader)}`);
      throw e;
    } else {
      logger.error(e.message);
      throw e;
    }
  }
}

async function getUserPermissions(corpID, force = false) {
  if (!force) {
    const permission = await cache.get(`perm:${corpID}`);
    if (permission) return JSON.parse(permission);
  }
  return await fetchUserPermissions(corpID);
}

async function getUserRoles(corpID, force = false) {
  if (!force) {
    const role = await cache.get(`role:${corpID}`);
    if (role) return JSON.parse(role);
  }
  return await fetchUserRoles(corpID);
}

module.exports = {
  getUserPermissions,
  getUserRoles,
};
