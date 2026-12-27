import moment from 'moment';
import type { ReactNode } from 'react';
import React, { useEffect, useState } from 'react';

import {
  CheckCircleTwoTone,
  CheckOutlined,
  CloseCircleTwoTone,
  ExclamationCircleTwoTone,
} from '@ant-design/icons';
import { Button, Collapse, Modal, Spin, Steps } from 'antd';
import { allExpanded, darkStyles, defaultStyles, JsonView } from 'react-json-view-lite';
import 'react-json-view-lite/dist/index.css';
import { useSelector } from 'umi';
import { errorStates } from '../const';
import type { RunningFlowDetail } from '../data';

import type { ConnectState } from '@/models/connect';
import { fetchRunningFlowDetail } from '../service';
import styles from './RunningFlowStepModal.less';

const { Step } = Steps;
const { Panel } = Collapse;

const excludeKeys = ['flow_id', 'key', 'note', 'summary'];

const renderTime = (time: string | Date) => (
  <div className={styles.secondaryText}>{moment(time).format('YYYY-MM-DD HH:mm:ss')}</div>
);

const renderVariable = (key: string, value: string | number | ReactNode) => (
  <p key={key}>
    <span style={{ fontWeight: 'bold', fontStyle: 'italic', textTransform: 'capitalize' }}>
      {key}:{' '}
    </span>
    <span>{value}</span>
  </p>
);

const renderSmartITOrSNow = (url: string, label: string, ticketNumber: string | null) => (
  <p>
    <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>{label}: </span>
    <a href={`${url}`} target="_blank" rel="noreferrer">
      {ticketNumber}
    </a>
  </p>
);

const RunningFlowStepModal: React.FC<{
  visible: boolean;
  onCancel: (e: React.MouseEvent<HTMLElement>) => void;
  even_id?: number;
}> = ({ visible, onCancel, even_id }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<RunningFlowDetail | undefined>(undefined);
  const smartITUrl = useSelector((state: ConnectState) => state.envConfig.smartITUrl);
  const snowUrl = useSelector((state: ConnectState) => state.envConfig.snowUrl);

  useEffect(() => {
    if (even_id && visible) {
      setLoading(true);
      fetchRunningFlowDetail(even_id).then((resp) => {
        setData(resp);
        setLoading(false);
      });
    }
  }, [even_id, visible]);

  let children = <Spin />;
  if (!loading && data) {
    const url: string =
      data.incident_ticket_no.length > 10
        ? `${smartITUrl}${data.incident_ticket_no}`
        : `${snowUrl}/nav_to.do?uri=%2Fincident.do%3Fsysparm_view%3DStandard%26sysparm_query%3Dnumber%253D${data.incident_ticket_no}`;
    const firstStep = (
      <Step
        key="a"
        icon={<CheckCircleTwoTone twoToneColor="#52c41a" />}
        title={
          <div>
            <Collapse expandIconPosition={'right'} ghost style={{ marginTop: '-5px' }}>
              <Panel header="Create Incident Ticket" key="1">
                {renderSmartITOrSNow(url, 'Ticket Number', data.incident_ticket_no)}
                {renderVariable('Transaction ID', data.incident_ticket_t_id)}
                {renderVariable('description', data?.context.event_message)}
              </Panel>
            </Collapse>
            {renderTime(data.first_alert_time)}
          </div>
        }
      />
    );
    const restSteps: any = [];
    let currentStep: number = 0;
    data.context.task_chain.forEach((task, i) => {
      let header = task.description;
      let icon = task.end_at ? (
        <CheckCircleTwoTone twoToneColor="#52c41a" />
      ) : (
        <ExclamationCircleTwoTone twoToneColor="orange" />
      );
      if (i + 1 === data.context.task_chain.length && errorStates.includes(data.status)) {
        icon = <CloseCircleTwoTone twoToneColor="red" />;
        header = `${data.status.toUpperCase()} - ${header}`;
      }
      const panelContent = Object.keys(task.input)
        .filter((k) => !excludeKeys.includes(k))
        .map((k) => renderVariable(k, task.input[k]));
      if (task.action_type === 'smart_it') {
        const link = `${smartITUrl}${task.task_or_ticket_id}`;
        panelContent.push(renderSmartITOrSNow(link, 'Work Order ID', task.task_or_ticket_id));
      }
      if (task.action_type === 'SNow') {
        const link = `${snowUrl}/nav_to.do?uri=%2Fincident_task.do%3Fsysparm_view%3DStandard%26sysparm_query%3Dnumber%253D${task.task_num}`;
        panelContent.push(
          renderSmartITOrSNow(link, 'Incident Task Number', task.task_num),
          renderVariable('Transaction ID', task.task_or_ticket_id),
        );
      }
      if (task.output) {
        let result;
        try {
          const dark = window.localStorage.getItem('localTheme') === 'realDark';
          result = (
            <JsonView
              data={JSON.parse(task.output)}
              shouldExpandNode={allExpanded}
              style={dark ? darkStyles : defaultStyles}
            />
          );
        } catch (e) {
          result = `${task.output}`;
        }
        panelContent.push(renderVariable('result', result));
      }
      restSteps.push(
        <Step
          key={`${currentStep}`}
          icon={icon}
          title={
            <div>
              <Collapse expandIconPosition={'right'} ghost style={{ marginTop: '-5px' }}>
                <Panel header={header} key="1">
                  {panelContent}
                </Panel>
              </Collapse>
              {renderTime(task.end_at || task.start_at)}
            </div>
          }
        />,
      );
      currentStep += 1;
      if (task.end_at) {
        restSteps.push(
          <Step
            icon={<CheckOutlined />}
            description={<span className={styles.secondaryText}>{task.condition_desc}</span>}
          />,
        );
        currentStep += 1;
      }
    });

    children = (
      <Steps direction="vertical" current={currentStep + 1}>
        {[firstStep, ...restSteps]}
      </Steps>
    );
  }

  return (
    <Modal
      visible={visible}
      onCancel={onCancel}
      footer={[
        <Button
          key="refresh"
          type="primary"
          loading={loading}
          onClick={() => {
            setLoading(true);
            if (even_id) {
              fetchRunningFlowDetail(even_id).then((resp) => {
                setData(resp);
                setLoading(false);
              });
            }
          }}
        >
          Refresh
        </Button>,
      ]}
    >
      {children}
    </Modal>
  );
};

export default RunningFlowStepModal;
