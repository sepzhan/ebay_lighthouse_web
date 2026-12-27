import React, { useState, useEffect } from 'react';
import type { MutableRefObject } from 'react';
import { Switch, Dropdown, Menu, Button } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import type { ActionType } from '@ant-design/pro-table';

const AuthRefresh: React.FC<{
  actionRef: MutableRefObject<ActionType | undefined>;
  defaultRunning?: boolean;
}> = ({ actionRef, defaultRunning = true }) => {
  const [pollingInterval, setPollingInterval] = useState<number>(15000);
  const [polling, setPolling] = useState<ReturnType<typeof setInterval> | undefined>(() =>
    defaultRunning ? setInterval(() => actionRef.current?.reload(), pollingInterval) : undefined,
  );
  // remove auto retrieve when component will unmount
  useEffect(() => {
    return () => {
      if (polling) {
        clearInterval(polling);
      }
    };
  }, [polling]);

  return (
    <div>
      <Switch
        style={{ margin: '0px 15px 2px 15px' }}
        size="small"
        checked={!!polling}
        onChange={(checked) => {
          if (checked) {
            if (polling) clearInterval(polling);
            const handler = setInterval(() => actionRef.current?.reload(), pollingInterval);
            setPolling(handler);
            return;
          }
          if (polling) clearInterval(polling);
          setPolling(undefined);
        }}
      />
      <span style={{ fontSize: 15, fontWeight: 400, marginRight: -2 }}>Refresh Every</span>
      <Dropdown
        overlay={
          <Menu
            onClick={({ key }) => {
              setPollingInterval(Number.parseInt(key, 10));
              if (polling) {
                clearInterval(polling);
                const handler = setInterval(
                  () => actionRef.current?.reload(),
                  Number.parseInt(key, 10),
                );
                setPolling(handler);
              }
            }}
          >
            <Menu.Item key="15000">15s</Menu.Item>
            <Menu.Item key="45000">45s</Menu.Item>
            <Menu.Item key="75000">75s</Menu.Item>
          </Menu>
        }
      >
        <Button style={{ padding: '4px 5px' }} type="text" disabled={!!polling}>
          {`${pollingInterval / 1000}s`} <DownOutlined />
        </Button>
      </Dropdown>
    </div>
  );
};

export default AuthRefresh;
