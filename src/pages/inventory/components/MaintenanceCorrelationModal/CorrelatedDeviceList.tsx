import { WifiOutlined } from '@ant-design/icons';
import { Card, List, Skeleton } from 'antd';
import type { Moment } from 'moment';
import React, { useEffect, useState } from 'react';
import { updateDevice } from '../../service';
import type { CorrelatedDevice } from './index';
import MaintenanceItem from './MaintenanceItem';

type CorrelatedDeviceListProps = {
  loading: boolean;
  start: boolean;
  correlatedDevices: CorrelatedDevice[];
  cr_end_datetime: Moment;
  cr_number: string;
  onFinished: () => any;
};

const CorrelatedDeviceList: React.FC<CorrelatedDeviceListProps> = (props) => {
  const { loading, start, correlatedDevices, cr_end_datetime, cr_number, onFinished } = props;

  const [correlationStates, setCorrelationStates] = useState<boolean[]>([]);
  useEffect(
    () => setCorrelationStates(Array.from(correlatedDevices, () => false)),
    [correlatedDevices],
  );

  return (
    <Card bordered={false}>
      <Skeleton active loading={loading}>
        <List
          dataSource={correlatedDevices}
          renderItem={(item, index) => (
            <List.Item>
              <List.Item.Meta avatar={<WifiOutlined />} title={item.name} />
              <MaintenanceItem
                start={start}
                request={async () =>
                  await updateDevice(item.id, {
                    status: 'maintain',
                    cr_type: 'Secondary',
                    cr_number,
                    cr_end_datetime: cr_end_datetime.format(),
                  })
                }
                onRequestFinished={() => {
                  correlationStates[index] = true;
                  if (correlationStates.every((i) => i)) {
                    onFinished();
                  }
                }}
              />
            </List.Item>
          )}
        />
      </Skeleton>
    </Card>
  );
};

export default CorrelatedDeviceList;
