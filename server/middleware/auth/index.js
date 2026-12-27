const passport = require('koa-passport');
const Strategy = require('passport-saml-encrypted').Strategy;
const Router = require('koa-router');
const send = require('koa-send');

const logger = require('../../utils/logger')(__filename);
const { getUserPermissions, getUserRoles } = require('../../utils/permission');
const config = require(`../../../config/server/config.${process.env.kv_env}`);

passport.serializeUser(function (user, done) {
  done(null, user);
});

passport.deserializeUser(function (obj, done) {
  done(null, obj);
});

passport.use(new Strategy(config.saml, (profile, done) => done(null, profile)));
require('./saml');

const authMiddleware = async (ctx, next) => {
  if (ctx.isAuthenticated()) {
    await next();
  } else if (!/^(\/[\w-]+\/api|\/auth)/.test(ctx.originalUrl)) {
    ctx.redirect(`/auth/login?redirect=${encodeURIComponent(ctx.originalUrl)}`);
  } else {
    ctx.status = 401;
    ctx.body = { authUrl: '/auth/login' };
  }
};

const directory = process.argv[2];
// auth Routes
const authRouter = new Router();

authRouter.get('/', authMiddleware, async (ctx, next) => {
  await send(ctx, '/index.html', { root: `${config.baseDir}/${directory}` });
  ctx.set(config.securityHeaders);
});

authRouter.get('/auth/login', passport.authenticate('saml'));

authRouter.post('/auth/saml/callback', passport.authenticate('saml'), (ctx) =>
  ctx.redirect(`${decodeURIComponent(ctx.query.redirect || '/')}`),
);

authRouter.get('/auth/user/', async (ctx, next) => {
  const user = ctx.req.user;
  if (user) {
    ctx.body = user;
  }
});

authRouter.get('/auth/user/role/', async (ctx, next) => {
  const user = ctx.req.user;
  if (user) {
    ctx.body = user;
    const [permissions, roles] = await Promise.all([
      getUserPermissions(user.Corpid, true),
      getUserRoles(user.Corpid, true),
    ]);
    ctx.body.permissions = permissions;
    ctx.body.roles = roles;
  }
});

module.exports = { passport, authMiddleware, authRouter };
