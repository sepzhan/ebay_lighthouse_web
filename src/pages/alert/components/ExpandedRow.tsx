import { Button, Spin } from 'antd';

import React, { useState, useEffect } from 'react';
import moment from 'moment';
import type { Alert } from '../data';
import { fetchAlert } from '../service';

const ExpandedRow: React.FC<{ id: number; count: number; tab: string }> = ({
  id,
  count = 0,
  tab,
}) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setAlerts([]);
    if (page === 1) {
      setLoading(true);
      fetchAlert(id, page, tab)
        .then((res) => {
          setAlerts([...res.data]);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setPage(1);
    }
  }, [count]);
  useEffect(() => {
    setLoading(true);
    fetchAlert(id, page, tab)
      .then((res) => {
        setAlerts([...alerts, ...res.data]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [page]);
  return (
    <Spin spinning={loading}>
      {alerts.map((item) => {
        const datetime = moment(item.time).format('MM-DD HH:mm:ss');
        const delta = moment.duration(moment().diff(moment(item.time))).asSeconds();
        const color = delta <= 600 ? 'red' : '';
        return <p style={{ color }} key={datetime}>{`${datetime} -- ${item.message}`}</p>;
      })}
      {page * 10 < count && (
        <div style={{ textAlign: 'center' }}>
          <Button type="link" onClick={() => setPage((p) => p + 1)}>
            Load More
          </Button>
        </div>
      )}
    </Spin>
  );
};

export default ExpandedRow;
