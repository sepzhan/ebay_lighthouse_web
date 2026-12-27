const Router = require('koa-router');
const { permRequired } = require('../../middleware/rbac');
const { P } = require('../../utils/const');

const views = require('./views');

const router = new Router();

// Note
router.delete('/:path(alert/event/\\d+/note/\\d+/)', permRequired(P.DELETE_NOTE), views.pureProxy);
router.patch('/:path(alert/event/\\d+/note/\\d+/)', permRequired(P.UPDATE_NOTE), views.pureProxy);
router.post('/:path(alert/event/\\d+/note/)', permRequired(P.CREATE_NOTE), views.pureProxy);
router.post('/:path(alert/bulk_creation_note/)', permRequired(P.CREATE_NOTE), views.pureProxy);

// Admin Note
router.delete(
  '/:path(alert/event/\\d+/any_note/\\d+/)',
  permRequired(P.DELETE_ANY_NOTE),
  views.pureProxy,
);
router.patch(
  '/:path(alert/event/\\d+/any_note/\\d+/)',
  permRequired(P.UPDATE_ANY_NOTE),
  views.pureProxy,
);

// Alert
router.patch('/:path(alert/event/\\d+/)', permRequired(P.UPDATE_ALERT_STATUS), views.pureProxy);
router.patch(
  '/:path(alert/archived_event/\\d+/)',
  permRequired(P.UPDATE_ALERT_STATUS),
  views.pureProxy,
);
router.post('/:path(alert/read)', views.pureProxy);

// Suppression Alert
router.post('/:path(alert/mute_rule/)', permRequired(P.CREATE_MUTE_RULE), views.pureProxy);
router.delete('/:path(alert/mute_rule/\\d+/)', permRequired(P.DELETE_MUTE_RULE), views.pureProxy);

// Smart IT ticket
router.post(
  '/:path(alert/event/incident_ticket/)',
  permRequired(P.CREATE_INCIDENT_TICKET),
  views.createTicket,
);

// location
router.post('/:path(network/location/)', permRequired(P.CREATE_LOCATION), views.pureProxy);
router.delete('/:path(network/location/\\d+/)', permRequired(P.DELETE_LOCATION), views.pureProxy);
router.patch('/:path(network/location/\\d+/)', permRequired(P.UPDATE_LOCATION), views.pureProxy);

// location tag
router.post('/:path(network/location-tag/)', permRequired(P.CREATE_LOCATION_TAG), views.pureProxy);
router.delete(
  '/:path(network/location-tag/\\d+/)',
  permRequired(P.DELETE_LOCATION_TAG),
  views.pureProxy,
);
router.patch(
  '/:path(network/location-tag/\\d+/)',
  permRequired(P.UPDATE_LOCATION_TAG),
  views.pureProxy,
);

// device
router.post('/:path(network/device/)', permRequired(P.CREATE_DEVICE), views.pureProxy);
router.delete('/:path(network/device/\\d+/)', permRequired(P.DELETE_DEVICE), views.pureProxy);
router.patch(
  '/:path(network/device/\\d+/)',
  permRequired([P.UPDATE_DEVICE, P.UPDATE_DEVICE_PART]),
  views.pureProxy,
);
router.patch(
  '/:path(network/device/bulk_update/)',
  // permRequired([P.UPDATE_DEVICE, P.UPDATE_DEVICE_PART]),
  views.pureProxy,
);

// device tag
router.post('/:path(network/device-tag/)', permRequired(P.CREATE_DEVICE_TAG), views.pureProxy);
router.delete(
  '/:path(network/device-tag/\\d+/)',
  permRequired(P.DELETE_DEVICE_TAG),
  views.pureProxy,
);
router.patch(
  '/:path(network/device-tag/\\d+/)',
  permRequired(P.UPDATE_DEVICE_TAG),
  views.pureProxy,
);

// device/module model
router.post('/:path(network/model/)', permRequired(P.CREATE_MODEL), views.pureProxy);
router.delete('/:path(network/model/\\d+/)', permRequired(P.DELETE_MODEL), views.pureProxy);
router.patch(
  '/:path(network/model/\\d+/)',
  permRequired([P.UPDATE_MODEL, P.UPDATE_MODEL_PART]),
  views.pureProxy,
);

// module
router.post('/:path(network/module/)', permRequired(P.CREATE_MODULE), views.pureProxy);
router.delete('/:path(network/module/\\d+/)', permRequired(P.DELETE_MODULE), views.pureProxy);
router.patch(
  '/:path(network/module/\\d+/)',
  permRequired([P.UPDATE_MODULE, P.UPDATE_MODULE_PART]),
  views.pureProxy,
);

// interface
router.patch(
  '/:path(net_tools/interface/\\d+/)',
  permRequired(P.UPDATE_INTERFACE_PART),
  views.pureProxy,
);
// endpoint owner search
router.post(
  '/:path(net_tools/clear_pass_owner/)',
  permRequired(P.CREATE_CLEARPASS_DEVICE_OWNER),
  views.pureProxy,
);
router.delete(
  '/:path(net_tools/clear_pass_owner/\\d+/)',
  permRequired(P.DELETE_CLEARPASS_DEVICE_OWNER),
  views.pureProxy,
);
router.patch(
  '/:path(net_tools/clear_pass_owner/\\d+/)',
  permRequired(P.UPDATE_CLEARPASS_DEVICE_OWNER),
  views.pureProxy,
);

// interface tag
router.post(
  '/:path(net_tools/interface-tag/)',
  permRequired(P.CREATE_INTERFACE_TAG),
  views.pureProxy,
);
router.delete(
  '/:path(net_tools/interface-tag/\\d+/)',
  permRequired(P.DELETE_INTERFACE_TAG),
  views.pureProxy,
);
router.patch(
  '/:path(net_tools/interface-tag/\\d+/)',
  permRequired(P.UPDATE_INTERFACE_TAG),
  views.pureProxy,
);

// Port Provisioning
router.post(
  '/:path(config_provisioning/submit_port_provisioning_request/)',
  permRequired(P.SUBMIT_PORT_PROVISIONING),
  views.pureProxy,
);
router.delete(
  '/:path(workflow/flow_operations/\\d+/)',
  permRequired(P.DELETE_PORT_PROVISIONING),
  views.pureProxy,
);

router.get('/:path(.*)', views.pureProxy);

module.exports = router;
