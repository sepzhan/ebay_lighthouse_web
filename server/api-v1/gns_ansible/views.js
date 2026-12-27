const { proxy } = require('../../utils/proxy');

const { apiHosts } = require(`../../../config/server/config.${process.env.kv_env}`);

module.exports = {
  pureProxy,
};

async function pureProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.gns_ansible,
    path: `/gns_ansible/api/v1/${ctx.params.path}`,
  });
  await next();
}
