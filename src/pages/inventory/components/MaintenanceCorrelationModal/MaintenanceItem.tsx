import React, { useState, useEffect } from 'react';
import { LoadingOutlined, CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import styles from './index.less';

type MaintenanceItemProps = {
  start: boolean;
  request: () => Promise<any>;
  onRequestFinished: () => void;
};

const MaintenanceItem: React.FC<MaintenanceItemProps> = (props) => {
  const { start, request, onRequestFinished } = props;
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    if (start) {
      setLoading(true);
      request()
        .then(() => {
          setLoading(false);
          setSuccess(true);
          onRequestFinished();
        })
        .catch(() => {
          setLoading(false);
          setFailed(true);
          onRequestFinished();
        });
    }
  }, [start]);

  return (
    <div>
      {loading && <LoadingOutlined className={styles.loading} />}
      {!loading && success && <CheckCircleTwoTone twoToneColor="#52c41a" />}
      {!loading && failed && <CloseCircleTwoTone twoToneColor="#ff4d4f" />}
    </div>
  );
};

export default MaintenanceItem;
