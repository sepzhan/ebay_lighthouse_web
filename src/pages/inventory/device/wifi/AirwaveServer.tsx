import React from 'react';

import DeviceTable from '../../components/DeviceTable';

const fields: string[] = [
  'name',
  'location__id',
  'location__network_code',
  'location__region',
  'dev_class',
  'mgmt_ip',
  'status',
  'tags',
  'tags__id',
];

const Table: React.FC<{}> = () => <DeviceTable fields={fields} type="airwaveServer" />;

export default Table;
