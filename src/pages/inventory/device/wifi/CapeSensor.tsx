import React from 'react';

import DeviceTable from '../../components/DeviceTable';

const fields: string[] = [
  'name',
  'location__id',
  'location__network_code',
  'location__region',
  'serial_number',
  'dev_class',
  'device_model__id',
  'device_model__pid',
  'ethernet_mac',
  'wifi_mac',
  'status',
  'tags',
  'tags__id',
];

const Table: React.FC<{}> = () => <DeviceTable fields={fields} type="capeSensor" />;

export default Table;
