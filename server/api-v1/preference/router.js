const Router = require('koa-router');

const views = require('./views');

const router = new Router();

router
  .get('/', views.getPreference)
  .patch('/', views.updatePreference)
  .delete('/', views.clearPreference);

module.exports = router;
