const logger = require('../../utils/logger')(__filename);
const { getUserPermissions } = require('../../utils/permission');
const config = require(`../../../config/server/config.${process.env.kv_env}`);

async function accessControl(ctx, next) {
  if (!config.RBAC.enabled) {
    await next();
    return;
  }
  const corpID = ctx.req.user.Corpid;
  const permissions = await getUserPermissions(corpID);
  if (isAuthorized(ctx, permissions)) {
    await next();
  } else {
    ctx.status = 403;
    ctx.body = { message: '403 Forbidden' };
    logger.warn(`${corpID} access ${ctx.method} ${ctx.path} denied`);
  }
}

function permRequired(permission) {
  return async (ctx, next) => {
    if (!config.RBAC.enabled) {
      await next();
      return;
    }
    const corpID = ctx.req.user.Corpid;
    let permissions = await getUserPermissions(corpID);
    const editableFieldsMapping = permissions.reduce(
      (pre, curr) => ({ ...pre, [curr.name]: curr.field_name }),
      {},
    );
    const permissions_name = permissions.map((item) => item.name);
    if (typeof permission === 'string') {
      permission = [permission];
    }
    let flag = false;
    permission.forEach((perm) => {
      if (permissions_name.includes(perm)) {
        flag = true;
        if (editableFieldsMapping[perm].length !== 0) {
          // ensure partial update
          // warning!!! partial update and full update are not compatible, full update will be ignore if the user has both permissions
          const requestBody = {};
          editableFieldsMapping[perm].forEach((field) => {
            if (field in ctx.request.body) {
              requestBody[field] = ctx.request.body[field];
            }
          });
          ctx.request.body = requestBody;
        }
      }
    });
    if (flag) {
      await next();
    } else {
      ctx.status = 403;
      ctx.body = { message: '403 Forbidden' };
      logger.warn(`${corpID} access ${ctx.method} ${ctx.path} denied`);
    }
  };
}

function isAuthorized(ctx, permissions) {
  for (const perm of permissions) {
    if (
      perm.method.toLowerCase() === ctx.method.toLowerCase() &&
      new RegExp(perm.url).test(ctx.path)
    ) {
      return true;
    }
  }
}

module.exports = {
  RBAC: accessControl,
  permRequired,
};
