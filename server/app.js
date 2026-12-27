const fs = require('fs');

const logger = require('./utils/logger')(__filename);
const config = require(`../config/server/config.${process.env.kv_env}`);

const Koa = require('koa');
const app = new Koa();
app.keys = [`${config.projectName}`];
app.proxy = true;

// body parser middleware
const BodyParser = require('koa-bodyparser');
app.use(BodyParser());

// compress & static middleware
const serve = require('koa-static-cache');
const directory = process.argv[2];
app.use(serve(directory, { maxAge: 365 * 24 * 3600, buffer: true, gzip: true }));

// logger middleware
const LoggerMiddleware = require('./middleware/json-logger');
app.use(LoggerMiddleware());

// liveness probe
const Router = require('koa-router');
const livenessRouter = new Router();
livenessRouter.get('/livenessprobe', async (ctx, next) => {
  ctx.body = { status: 'success', app: config.projectName };
});
app.use(livenessRouter.routes());

// session middleware
const session = require('koa-generic-session');
const redisStore = require('koa-redis');
app.use(
  session({
    store: redisStore(config.redis),
    key: `${config.projectName}.sid`,
    prefix: 'sess:',
  }),
);

// authentication middleware
const { passport, authMiddleware, authRouter } = require('./middleware/auth');
app.use(passport.initialize());
app.use(passport.session());
app.use(authRouter.routes());
app.use(authMiddleware);

// auto discover & load router
// this will auto discover router in api-{version}/{module}/router.js
fs.readdirSync(__dirname).forEach((apiDir) => {
  if (!apiDir.startsWith('api-')) {
    return;
  }
  const prefix = apiDir.split('-').join('/');
  fs.readdirSync(`${__dirname}/${apiDir}`).forEach((appDir) => {
    let filePath = `${__dirname}/${apiDir}/${appDir}/router.js`;
    if (fs.existsSync(filePath)) {
      let router = require(filePath);
      router.prefix(`/${appDir}/${prefix}`);
      app.use(router.routes());
      logger.info(`load routers from ${appDir}: ${router.stack.map((i) => i.path)}`);
    }
  });
});

// send default page
// for frontend history mode
const send = require('koa-send');
const path = require('path');
const staticFileRegex = /\.(jpg|jpeg|gif|png|css|js|ico|xml|rss|txt|svg)$/i;
app.use(async (ctx, next) => {
  if (ctx.path === '/favicon.ico') {
    try {
      await send(ctx, 'favicon.ico', { root: directory });
      return;
    } catch (err) {}
  }
  if (staticFileRegex.test(ctx.originalUrl)) {
    return await next();
  }
  if (ctx.method.toUpperCase() === 'GET' && ctx.status === 404 && ctx.body === undefined) {
    await send(ctx, path.join(directory, 'index.html'));
    ctx.set(config.securityHeaders);
  }
  await next();
});

logger.info('run end app.js');

module.exports = app;
