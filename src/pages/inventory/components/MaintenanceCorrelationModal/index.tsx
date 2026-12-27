import { Modal } from 'antd';
import type { Moment } from 'moment';
import moment from 'moment';
import React, { useCallback, useEffect, useState } from 'react';
import type { DeviceListItem } from '../../data';
import { queryDevice } from '../../service';
import CorrelatedDeviceList from './CorrelatedDeviceList';
import styles from './index.less';

type MaintenanceCorrelationModalProps = {
  visible: boolean;
  handleVisible: any;
  deviceName: string;
  cr_end_datetime: Moment;
  cr_number: string;
  onFinished: () => any;
};

export interface CorrelatedDevice {
  id: number;
  name: string;
}

const MaintenanceCorrelationModal: React.FC<MaintenanceCorrelationModalProps> = (props) => {
  const { visible, handleVisible, deviceName, cr_end_datetime, cr_number, onFinished } = props;
  const [loading, setLoading] = useState<boolean>(true);
  const [start, setStart] = useState<boolean>(false);
  const [correlatedDevices, setCorrelatedDevices] = useState<CorrelatedDevice[]>([]);
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      queryDevice({ uplink_hostname: deviceName, status__in: 'prod', pageSize: 1000 }).then(
        (resp) => {
          setCorrelatedDevices(
            resp.data.map((item: DeviceListItem) => ({ id: item.id, name: item.name })),
          );
          setLoading(false);
        },
      );
    }
  }, [visible, deviceName]);

  const reset = useCallback(() => {
    if (start) setStart(false);
    if (confirmLoading) setConfirmLoading(true);
  }, []);

  return (
    <Modal
      visible={visible}
      okText="Confirm"
      cancelText="Close"
      confirmLoading={confirmLoading}
      onOk={() => {
        setStart(true);
        setConfirmLoading(true);
      }}
      onCancel={() => {
        handleVisible(false);
        reset();
      }}
    >
      <p className={styles.notice}>
        Status of <span>{deviceName}</span> will be changed to <span>MAINTAIN</span> until{' '}
        <span>
          {moment.isMoment(cr_end_datetime) && cr_end_datetime.format('YYYY-MM-DD HH:mm:ss')}
        </span>
        .
        <br />
        Connected APs status will be updated:
      </p>
      <CorrelatedDeviceList
        loading={loading}
        start={start}
        cr_number={cr_number}
        cr_end_datetime={cr_end_datetime}
        correlatedDevices={correlatedDevices}
        onFinished={() => {
          reset();
          onFinished();
        }}
      />
    </Modal>
  );
};

export default MaintenanceCorrelationModal;
