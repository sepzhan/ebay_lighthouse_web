import React from 'react';

import DeviceTable from '../../components/DeviceTable';

const fields: string[] = [
  'name',
  'location__id',
  'location__network_code',
  'location__region',
  'dev_class',
  'serial_number',
  'mgmt_ip',
  'mgmt_mac',
  'status',
  'wlc_connected_ap_num',
  'device_model__id',
  'device_model__pid',
  'firmware_version',
  'tags',
  'tags__id',
];

const Table: React.FC<{}> = () => <DeviceTable fields={fields} type="wlc" />;

export default Table;
