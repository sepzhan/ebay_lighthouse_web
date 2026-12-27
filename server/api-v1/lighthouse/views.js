const { proxy } = require('../../utils/proxy');

const { apiHosts } = require(`../../../config/server/config.${process.env.kv_env}`);

module.exports = {
  pureProxy,
  createTicket,
};

async function pureProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse,
    path: `/lighthouse/api/v1/${ctx.params.path}`,
  });
  await next();
}

async function createTicket(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse,
    path: `/lighthouse/api/v1/${ctx.params.path}`,
    timeout: 30 * 1000,
  });
  await next();
}
