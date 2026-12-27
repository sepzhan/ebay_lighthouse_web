const Router = require('koa-router');
const { permRequired } = require('../../middleware/rbac');
const { P } = require('../../utils/const');

const views = require('./views');

const router = new Router();

// device auto retrieve

router.post(
  '/:path(simple/palo-alto/retrieve_base_info/)',
  permRequired(P.AUTO_RETRIEVE_DEVICE),
  views.pureProxy,
);
router.post(
  '/:path(simple/bigip/retrieve_base_info/)',
  permRequired(P.AUTO_RETRIEVE_DEVICE),
  views.pureProxy,
);

router.get('/:path(.*)', views.pureProxy);

module.exports = router;
