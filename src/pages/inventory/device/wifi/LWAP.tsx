import React from 'react';

import DeviceTable from '../../components/DeviceTable';

const fields: string[] = [
  'name',
  'location__id',
  'location__network_code',
  'location__region',
  'dev_class',
  'serial_number',
  'associated_wlc',
  'mgmt_mac',
  'connected_interface',
  'mgmt_ip',
  'status',
  'controller_name',
  'uplink_hostname',
  'uplink_interface',
  'device_model__id',
  'device_model__pid',
  'firmware_version',
  'tags',
  'tags__id',
];

const Table: React.FC<{}> = () => <DeviceTable fields={fields} type="lwap" />;

export default Table;
