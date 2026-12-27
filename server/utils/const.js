module.exports = {
  P: {
    // Alert
    UPDATE_ALERT_STATUS: 'update_alert_status',
    // Note
    UPDATE_NOTE: 'update_note',
    UPDATE_ANY_NOTE: 'update_any_note',
    CREATE_NOTE: 'create_note',
    DELETE_NOTE: 'delete_note',
    DELETE_ANY_NOTE: 'delete_any_note',
    // Suppression Alert
    CREATE_MUTE_RULE: 'create_mute_rule',
    DELETE_MUTE_RULE: 'delete_mute_rule',
    // Smart IT ticket
    CREATE_INCIDENT_TICKET: 'create_incident_ticket',
    // location
    CREATE_LOCATION: 'create_location',
    DELETE_LOCATION: 'delete_location',
    UPDATE_LOCATION: 'update_location',
    // location tag
    DELETE_LOCATION_TAG: 'delete_location_tag',
    UPDATE_LOCATION_TAG: 'update_location_tag',
    CREATE_LOCATION_TAG: 'create_location_tag',
    // device
    CREATE_DEVICE: 'create_device',
    DELETE_DEVICE: 'delete_device',
    UPDATE_DEVICE: 'update_device',
    UPDATE_DEVICE_PART: 'update_device_part',
    UPDATE_DEVICE_BULK_PART: 'update_device_bulk_part',
    UPDATE_DEVICE_LIMIT: 'update_device_limit',
    AUTO_RETRIEVE_DEVICE: 'auto_retrieve_device',
    // device tag
    DELETE_DEVICE_TAG: 'delete_device_tag',
    UPDATE_DEVICE_TAG: 'update_device_tag',
    CREATE_DEVICE_TAG: 'create_device_tag',
    // device/module model
    CREATE_MODEL: 'create_model',
    DELETE_MODEL: 'delete_model',
    UPDATE_MODEL: 'update_model',
    UPDATE_MODEL_PART: 'update_model_part',
    // module
    CREATE_MODULE: 'create_module',
    DELETE_MODULE: 'delete_module',
    UPDATE_MODULE: 'update_module',
    UPDATE_MODULE_PART: 'update_module_part',
    // interface
    UPDATE_INTERFACE_PART: 'update_interface_part',
    // interface tag
    DELETE_INTERFACE_TAG: 'delete_interface_tag',
    UPDATE_INTERFACE_TAG: 'update_interface_tag',
    CREATE_INTERFACE_TAG: 'create_interface_tag',
    // cert renew
    RETRY_CERT_RENEW: 'retry_cert_renew',
    GET_WORKFLOW_CERT_RENEW: 'get_workflow_cert_renew',
    // quick allow list
    GET_GINZA_ALLOW_LIST: 'get_ginza_allow_list',
    RETRY_QUICK_ALLOW_LIST: 'retry_quick_allow_list',
    DELETE_GINZA_ALLOW_LIST: 'delete_ginza_allow_list',
    CREATE_GINZA_ALLOW_LIST: 'create_ginza_allow_list',
    GET_WORKFLOW_QUICK_ALLOW_LIST: 'get_workflow_quick_allow_list',
    APPROVE_GINZA_ALLOW_LIST: 'approve_ginza_allow_list',
    // clearPass device owner
    CREATE_CLEARPASS_DEVICE_OWNER: 'create_clearpass_device_owner',
    DELETE_CLEARPASS_DEVICE_OWNER: 'delete_clearpass_device_owner',
    UPDATE_CLEARPASS_DEVICE_OWNER: 'update_clearpass_device_owner',
    // port provisioning
    GET_PORT_PROVISIONING_RECORD: 'get_port_provisioning_record',
    SUBMIT_PORT_PROVISIONING: 'submit_port_provisioning',
    RETRY_PORT_PROVISIONING: 'retry_port_provisioning',
    GET_WORKFLOW_PORT_PROVISIONING: 'get_workflow_port_provisioning',
    // cancel reject approve,
    APPROVE_PORT_PROVISIONING_WORKFLOW: 'approve_port_provisioning_workflow',
    DELETE_PORT_PROVISIONING: 'delete_port_provisioning',
    // workflow dashboard
    GET_WORKFLOW_DASHBOARD_RECORD: 'get_workflow_dashboard_record',
    GET_WORKFLOW_DASHBOARD: 'get_workflow_dashboard',
    RETRY_WORKFLOW_DASHBOARD: 'retry_workflow_dashboard',
    GET_WORKFLOW_DASHBOARD_EVENT: 'get_workflow_dashboard_event',
    // zto provisioning
    SUBMIT_ZTO_PROVISIONING: 'submit_ZTO_provisioning',
    GET_WORKFLOW_ZTO_PROVISIONING: 'get_workflow_ZTO_provisioning',
    RETRY_ZTO_PROVISIONING: 'retry_ZTO_provisioning',
    APPROVE_ZTO_PROVISIONING_WORKFLOW: 'approve_ZTO_provisioning_workflow',
    CONFIRM_ZTO_PROVISIONING_WORKFLOW: 'confirm_ZTO_provisioning_workflow',
    UPDATE_ZTO_PROVISIONING_WORKFLOW: 'update_ZTO_provisioning_workflow',
    DELETE_ZTO_PROVISIONING: 'delete_ZTO_provisioning',
    GET_ZTO_PROVISIONING_EVENT: 'get_ZTO_provisioning_event',
    // ZTO maintenance
    SUBMIT_ZTO_MAINTENANCE: 'submit_ZTO_maintenance',
    GET_WORKFLOW_ZTO_MAINTENANCE: 'get_workflow_ZTO_maintenance',
    RETRY_ZTO_MAINTENANCE: 'retry_ZTO_maintenance',
  },
  SSO_TOKEN_CACHE_KEY: 'sso:access_token',
};
