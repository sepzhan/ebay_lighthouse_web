const Router = require('koa-router');

const views = require('./views');

const router = new Router();

router.get('/', views.getConfig);

module.exports = router;
