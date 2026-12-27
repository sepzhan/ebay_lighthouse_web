import React from 'react';

import DeviceTable from '../components/DeviceTable';

const fields: string[] = [
  'name',
  'location__id',
  'location__network_code',
  'location__region',
  'dev_class',
  'serial_number',
  'mgmt_ip',
  'status',
  'device_model__id',
  'device_model__pid',
  'firmware_version',
  'tags',
  'tags__id',
];

const AllDeviceTable: React.FC<{}> = () => <DeviceTable fields={fields} type="all" />;

export default AllDeviceTable;
