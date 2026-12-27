const Router = require('koa-router');

const views = require('./views');
const { permRequired } = require('../../middleware/rbac');
const { P } = require('../../utils/const');
const { cache } = require('../../utils/cache');

const router = new Router();

router.get('/:path(flow/flow-run/.*)', views.pureProxy);
router.get('/:path(cert_renew/record/)', views.pureProxy);
router.get('/:path(cert_renew/report/)', views.pureProxy);
router.get('/:path(workflow/flow/cr-number/.*)', views.pureProxy);
router.get('/:path(quick_allow_list/macaddress_record_info/.*)', views.pureProxy);
router.get('/:path(config_provisioning/port_provisioning_record/.*)', views.pureProxy);
router.get('/:path(zto/.*)', views.pureProxy);
router.get('/:path(zto_maintenance/record/.*)', views.pureProxy);

router.get(
  '/:path(workflow/flow/cert_renew/\\d+/)',
  permRequired(P.GET_WORKFLOW_CERT_RENEW),
  views.workflowProxy,
);

router.get(
  '/:path(workflow/flow/quick_allow_list/\\d+/)',
  permRequired(P.GET_WORKFLOW_QUICK_ALLOW_LIST),
  views.workflowProxy,
);

// retry cert renew
router.post('/workflow/flow/cert_renew/retry/', permRequired(P.RETRY_CERT_RENEW), views.retryProxy);

// retry quick allow list
router.post(
  '/workflow/flow/quick_allow_list/retry/',
  permRequired(P.RETRY_QUICK_ALLOW_LIST),
  views.retryProxy,
);

router.post(
  '/:path(quick_allow_list/endpoint_allowlist_info_for_general/)',
  permRequired(P.GET_GINZA_ALLOW_LIST),
  views.pureProxy,
);

router.put(
  '/:path(quick_allow_list/cr_is_approved/\\d+/)',
  permRequired(P.APPROVE_GINZA_ALLOW_LIST),
  views.pureProxy,
);

// apply rate limit
const ratelimit = require('koa-ratelimit');
router.post(
  '/:path(quick_allow_list/remove_allowlist_for_general/)',
  permRequired(P.DELETE_GINZA_ALLOW_LIST),
  ratelimit({
    driver: 'redis',
    db: cache,
    duration: 10 * 1000, // milliseconds
    errorMessage: 'too many requests',
    id: (ctx) => `remove_allowlist_for_general-${ctx.req.user.Corpid}`,
    max: 5,
  }),
  views.pureProxy,
);

router.post(
  '/:path(quick_allow_list/add_allowlist_for_general/)',
  permRequired(P.CREATE_GINZA_ALLOW_LIST),
  ratelimit({
    driver: 'redis',
    db: cache,
    duration: 10 * 1000, // milliseconds
    errorMessage: 'too many requests',
    id: (ctx) => `add_allowlist_for_general-${ctx.req.user.Corpid}`,
    max: 5,
  }),
  views.pureProxy,
);

// port provisioning

router.get(
  '/:path(workflow/flow/port_provisioning/\\d+/)',
  permRequired(P.GET_WORKFLOW_PORT_PROVISIONING),
  views.workflowProxy,
);

router.post(
  '/:path(config_provisioning/port_provisioning_record/)',
  permRequired(P.GET_PORT_PROVISIONING_RECORD),
  views.pureProxy,
);

router.post(
  '/:path(config_provisioning/submit_port_provisioning_request/)',
  permRequired(P.SUBMIT_PORT_PROVISIONING),
  views.pureProxy,
);

// retry port provisioning
router.post(
  '/workflow/flow/port_provisioning/retry/',
  permRequired(P.RETRY_PORT_PROVISIONING),
  views.retryProxy,
);
// cancel reject approve
router.post(
  '/:path(workflow/flow_operations/port_provisioning)',
  permRequired(P.DELETE_PORT_PROVISIONING),
  views.deleteProvisioningProxy,
);

router.post(
  '/:path(workflow/node_operations/port_provisioning)',
  permRequired(P.APPROVE_PORT_PROVISIONING_WORKFLOW),
  views.approveProvisioningProxy,
);

// workflow dashboard
router.get(
  '/:path(workflow/flow/workflow_dashboard/\\d+/)',
  permRequired(P.GET_WORKFLOW_DASHBOARD),
  views.workflowProxy,
);

router.get(
  '/:path(workflow/flow/record/.*)',
  permRequired(P.GET_WORKFLOW_DASHBOARD_RECORD),
  views.flowProxy,
);

router.get(
  '/:path(workflow/event/workflow_dashboard/\\d+/)',
  permRequired(P.GET_WORKFLOW_DASHBOARD_EVENT),
  views.eventProxy,
);

router.post(
  '/workflow/flow/workflow_dashboard/retry/',
  permRequired(P.RETRY_WORKFLOW_DASHBOARD),
  views.retryProxy,
);

// zto provisioning
router.post('/:path(zto/request/)', permRequired(P.SUBMIT_ZTO_PROVISIONING), views.pureProxy);
router.post(
  '/:path(zto/add_access_switch_request/)',
  permRequired(P.SUBMIT_ZTO_PROVISIONING),
  views.pureProxy,
);

router.get(
  '/:path(workflow/flow/ZTO_provisioning/\\d+/)',
  permRequired(P.GET_WORKFLOW_ZTO_PROVISIONING),
  views.workflowProxy,
);

router.post(
  '/workflow/flow/ZTO_provisioning/retry/',
  permRequired(P.RETRY_ZTO_PROVISIONING),
  views.retryProxy,
);

// cancel reject approve
router.post(
  '/:path(workflow/flow_operations/ZTO_provisioning)',
  permRequired(P.DELETE_ZTO_PROVISIONING),
  views.deleteProvisioningProxy,
);

router.post(
  '/:path(workflow/node_operations/ZTO_provisioning/Approve/)',
  permRequired(P.APPROVE_ZTO_PROVISIONING_WORKFLOW),
  views.approveProvisioningProxy,
);
router.post(
  '/:path(workflow/node_operations/ZTO_provisioning/Confirm/)',
  permRequired(P.CONFIRM_ZTO_PROVISIONING_WORKFLOW),
  views.approveProvisioningProxy,
);
router.post(
  '/:path(workflow/node_operations/ZTO_provisioning/Update/)',
  permRequired(P.UPDATE_ZTO_PROVISIONING_WORKFLOW),
  views.approveProvisioningProxy,
);
router.post(
  '/:path(zto/wan_correct_record/)',
  permRequired(P.UPDATE_ZTO_PROVISIONING_WORKFLOW),
  views.pureProxy,
);
router.post(
  '/:path(zto/proxy/organizations/\\w+/inventory/claim)',
  permRequired(P.SUBMIT_ZTO_PROVISIONING),
  views.pureProxy,
);
router.get(
  '/:path(workflow/event/ZTO_provisioning/\\d+/)',
  permRequired(P.GET_ZTO_PROVISIONING_EVENT),
  views.eventProxy,
);
// ZTO Maintenance
router.post(
  '/:path(zto_maintenance/record/.*)',
  permRequired(P.SUBMIT_ZTO_MAINTENANCE),
  views.pureProxy,
);
router.get(
  '/:path(workflow/flow/ZTO_maintenance/\\d+/)',
  permRequired(P.GET_WORKFLOW_ZTO_MAINTENANCE),
  views.workflowProxy,
);

router.post(
  '/workflow/flow/ZTO_maintenance/retry/',
  permRequired(P.RETRY_ZTO_MAINTENANCE),
  views.retryProxy,
);
router.patch(
  '/:path(zto_maintenance/record/.*)',
  permRequired(P.SUBMIT_ZTO_MAINTENANCE),
  views.pureProxy,
);
module.exports = router;
