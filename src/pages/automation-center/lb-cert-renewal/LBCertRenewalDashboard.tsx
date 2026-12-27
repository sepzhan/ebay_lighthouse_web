import React, { useState, useEffect } from 'react';
import { Card } from 'antd';
import { getCertRenewRecordReport } from '../service';
import { secondsToHHMMSS } from '@/utils/utils';

import type { Report } from '../data';
import styles from '../styles.less';

const LBCertRenewalDashboard: React.FC = () => {
  const [report, setReport] = useState<Partial<Report>>({});
  useEffect(() => {
    getCertRenewRecordReport().then((data) => setReport(data));
    const handler = setInterval(async () => {
      const data = await getCertRenewRecordReport();
      setReport(data);
    }, 60 * 1000);
    return () => clearInterval(handler);
  }, []);
  let avgTimeString = '';
  if (report.avg_time) {
    const [hoursString, minutesString, secondsString] = secondsToHHMMSS(report.avg_time).split(':');
    const hours = parseInt(hoursString);
    const hoursText = '' ? hours === 0 : `${hours}h`;
    const minutes = parseInt(minutesString);
    const minutesText = '' ? minutes === 0 : `${minutes}min`;
    const seconds = parseInt(secondsString);
    const secondsText = '' ? seconds === 0 : `${seconds}s`;
    avgTimeString = [hoursText, minutesText, secondsText].join(' ');
  }
  return (
    <Card className={styles.reportCard} style={{ marginBottom: '16px' }}>
      <Card.Grid className={styles.reportItem} hoverable={false}>
        <span>Received Requests: </span>
        <span>{report.received_requests}</span>
      </Card.Grid>
      <Card.Grid className={styles.reportItem} hoverable={false}>
        <span>Completed Requests: </span>
        <span>{report.completed_requests}</span>
      </Card.Grid>
      <Card.Grid className={styles.reportItem} hoverable={false}>
        <span>Avg. Cert Renew Time: </span>
        <span>{avgTimeString}</span>
      </Card.Grid>
    </Card>
  );
};

export default LBCertRenewalDashboard;
