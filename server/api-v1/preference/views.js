const { cache } = require('../../utils/cache');
const logger = require('../../utils/logger')(__filename);

module.exports = {
  getPreference,
  updatePreference,
  clearPreference,
};

async function getPreference(ctx, next) {
  const { Corpid } = ctx.req.user;
  logger.warn(`source ip ${ctx.request.ip}`);
  const preference = await cache.get(`prefer:${Corpid}`);
  ctx.body = preference ? JSON.parse(preference) : {};
  await next();
}

async function updatePreference(ctx, next) {
  const { Corpid } = ctx.req.user;
  let oldPreference = await cache.get(`prefer:${Corpid}`);
  oldPreference = JSON.parse(oldPreference) || {};
  const newPreference = { ...oldPreference, ...ctx.request.body };
  cache.set(`prefer:${Corpid}`, JSON.stringify(newPreference));
  ctx.body = newPreference;
  await next();
}

async function clearPreference(ctx, next) {
  const { Corpid } = ctx.req.user;
  await cache.del(`prefer:${Corpid}`);
  ctx.status = 204;
  await next();
}
