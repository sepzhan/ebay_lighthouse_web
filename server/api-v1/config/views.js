const { thirdUrl } = require(`../../../config/server/config.${process.env.kv_env}`);

module.exports = {
  getConfig,
};

async function getConfig(ctx, next) {
  ctx.body = {
    smart_it_url: thirdUrl.smartIT,
    snow_url: thirdUrl.snowUrl,
  };
  await next();
}
