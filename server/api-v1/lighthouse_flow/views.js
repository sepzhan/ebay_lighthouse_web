const { proxy } = require('../../utils/proxy');

const { apiHosts } = require(`../../../config/server/config.${process.env.kv_env}`);

module.exports = {
  pureProxy,
  retryProxy,
  workflowProxy,
  flowProxy,
  deleteProvisioningProxy,
  approveProvisioningProxy,
  eventProxy,
};

async function pureProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: `/lighthouse_flow/api/v1/${ctx.params.path}`,
  });
  await next();
}
async function flowProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: `/lighthouse_flow/api/v1/workflow/flow/`,
  });
  await next();
}
async function retryProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: `/lighthouse_flow/api/v1/workflow/flow/retry/`,
  });
  await next();
}
async function workflowProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: `/lighthouse_flow/api/v1/workflow/flow/${ctx.params.path.split('/')[3]}`,
  });
  await next();
}

async function deleteProvisioningProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: '/lighthouse_flow/api/v1/workflow/flow_operations/',
  });
  await next();
}

async function approveProvisioningProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: '/lighthouse_flow/api/v1/workflow/node_operations/',
  });
  await next();
}

async function eventProxy(ctx, next) {
  await proxy(ctx, {
    host: apiHosts.lighthouse_flow,
    path: `/lighthouse_flow/api/v1/workflow/event/${ctx.params.path.split('/')[3]}`,
  });
  await next();
}
