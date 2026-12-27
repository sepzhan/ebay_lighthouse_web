const https = require('https');

const axios = require('axios');

const getAuthenticationHeader = require('./oauth-token');
const logger = require('./logger')(__filename);
const config = require(`../../config/server/config.${process.env.kv_env}`);

module.exports = { proxy, request };

/*
 * @param {Object} param
 *   - [`host`] proxy host
 *   - [`path`] proxy path
 *   - [`query`] query parameters
 *   - [`data`] quest body
 *   - [`headers`] quest body
 *   - [`method`] proxy http method
 *   - [`timeout`] wait timeout
 *   - [`responseHandler`] function: handle proxy response
 *
 * */
async function proxy(ctx, param) {
  param = param || {};
  const method = param.method || ctx.method;
  const data = method.toUpperCase() === 'GET' ? undefined : param.data || ctx.request.body;
  const headers = param.headers || {};
  const authHeader = await getAuthenticationHeader();
  Object.assign(headers, authHeader);
  if (ctx.req.user) {
    headers.User = ctx.req.user.Corpid;
    headers.FirstName = ctx.req.user.FirstName;
    headers.LastName = ctx.req.user.LastName;
  }
  try {
    let res = await axios({
      method,
      url: param.host + (param.path || ctx.path),
      headers,
      params: param.query || ctx.query,
      data,
      timeout: param.timeout || config.proxy.defaultTimeout,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    });
    if (param.responseHandler) {
      res = param.responseHandler(res);
    }
    ctx.status = res.status;
    ctx.body = res.data;
    return res;
  } catch (e) {
    if (e.response) {
      let res = e.response;
      const level = res.status >= 500 ? 'warn' : 'info';
      logger.log({
        level,
        message: `proxy failed.
    request: ${e.config.method} ${e.config.url}, body: ${JSON.stringify(e.config.data)}
    response: ${res.status} ${JSON.stringify(res.data)}`,
      });
      if (param.responseHandler) {
        res = param.responseHandler(res);
      }
      ctx.status = res.status;
      ctx.body = res.data;
      return res;
    } else if (e.code === 'ECONNABORTED') {
      logger.warn(`proxy timeout.
    request: ${e.config.method} ${e.config.url}, body: ${JSON.stringify(e.config.data)}`);
      ctx.status = 408;
      ctx.body = 'Request Timeout';
    } else if (e.request) {
      logger.error(`proxy connection failed.
    request: ${e.config.method} ${e.config.url}, body: ${JSON.stringify(e.config.data)}`);
      throw e;
    } else {
      logger.error(e.message);
      throw e;
    }
  }
}

async function request(ctx, param) {
  param = param || {};
  const headers = param.headers || {};
  const authHeader = await getAuthenticationHeader();
  Object.assign(headers, authHeader);
  if (ctx.req.user) {
    headers.User = ctx.req.user.Corpid;
  }
  try {
    return await axios({
      method: param.method || ctx.method,
      url: param.host + (param.path || ctx.path),
      headers,
      params: param.query || ctx.query,
      data: param.data || ctx.request.body,
      timeout: param.timeout || config.proxy.defaultTimeout,
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    });
  } catch (e) {
    return e;
  }
}
