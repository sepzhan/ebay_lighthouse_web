import type { ProSchemaValueEnumObj } from '@ant-design/pro-utils';

export const fieldValueEnum: Record<
  'status' | 'region',
  ProSchemaValueEnumObj &
    Record<
      string,
      { text: string; status?: 'success' | 'processing' | 'error' | 'default' | 'warning' }
    >
> = {
  status: {
    pre_prod: { text: 'Pre Prod', status: 'processing' },
    prod: { text: 'Prod', status: 'success' },
    maintain: { text: 'Maintain', status: 'error' },
    decom: { text: 'Decom', status: 'default' },
    dispose: { text: 'Dispose', status: 'default' },
  },
  region: {
    amer: { text: 'AMER' },
    apac: { text: 'APAC' },
    emea: { text: 'EMEA' },
  },
};

export const deviceTypeValueEnum: Record<
  string,
  ProSchemaValueEnumObj & Record<string, { text: string }>
> = {
  all: {
    'Aruba LWAP': { text: 'Aruba LWAP' },
    'Cisco IOS Switch': { text: 'Cisco IOS Switch' },
    'Cisco Router': { text: 'Cisco Router' },
    'Palo Alto Firewall': { text: 'Palo Alto Firewall' },
    'Aruba WLC': { text: 'Aruba WLC' },
    'End System': { text: 'End System' },
    'Juniper Router': { text: 'Juniper Router' },
    'Cisco IOS XR': { text: 'Cisco IOS XR' },
    'F5 Load Balancer': { text: 'F5 Load Balancer' },
    'Cisco Catalyst Switch': { text: 'Cisco Catalyst Switch' },
    'Arista Switch': { text: 'Arista Switch' },
    'Cisco Nexus Switch': { text: 'Cisco Nexus Switch' },
    Cyclades: { text: 'Cyclades' },
    'Zabbix Server': { text: 'Zabbix Server' },
    'SP Managed Router': { text: 'SP Managed Router' },
    'Airwave Server': { text: 'Airwave Server' },
    'Cape Sensor': { text: 'Cape Sensor' },
    AudioCodes: { text: 'AudioCodes' },
  },
  switch: {
    'Cisco IOS Switch': { text: 'Cisco IOS Switch' },
    'Cisco Catalyst Switch': { text: 'Cisco Catalyst Switch' },
    'Cisco Nexus Switch': { text: 'Cisco Nexus Switch' },
    'Arista Switch': { text: 'Arista Switch' },
  },
  router: {
    'Cisco Router': { text: 'Cisco Router' },
    'Cisco IOS XR': { text: 'Cisco IOS XR' },
    'SP Managed Router': { text: 'SP Managed Router' },
    'Juniper Router': { text: 'Juniper Router' },
  },
  cyclades: {
    Cyclades: { text: 'Cyclades' },
  },
  airwaveServer: {
    'Airwave Server': { text: 'Airwave Server' },
  },
  capeSensor: {
    'Cape Sensor': { text: 'Cape Sensor' },
  },
  lwap: {
    'Aruba LWAP': { text: 'Aruba LWAP' },
  },
  wlc: {
    'Aruba WLC': { text: 'Aruba WLC' },
  },
  firewall: {
    'Palo Alto Firewall': { text: 'Palo Alto Firewall' },
  },
  loadbalancer: {
    'F5 Load Balancer': { text: 'F5 Load Balancer' },
  },
  zabbix: {
    'Zabbix Server': { text: 'Zabbix Server' },
  },
  audioCodes: {
    AudioCodes: { text: 'AudioCodes' },
  },
};

export const editableDeviceTypes = [
  'switch',
  'router',
  'cyclades',
  'firewall',
  'loadbalancer',
  'zabbix',
  'capeSensor',
  'airwaveServer',
  'audioCodes',
];
