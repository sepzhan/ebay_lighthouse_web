import React from 'react';
import { useSelector, useDispatch } from 'umi';
import { Card, Avatar, Descriptions, Select, Radio, Divider } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import { tzStrings, tzStringItem } from '@/utils/const';
import styles from './index.less';

import { PreferenceSelector, UserSelector } from '@/utils/selectors';

const UserProfile: React.FC<{}> = () => {
  const preference = useSelector(PreferenceSelector);
  const user = useSelector(UserSelector);
  const dispatch = useDispatch();

  const roles = user?.roles;
  const roleNames = roles?.map((item) => item.name);
  const role = roleNames?.includes('admin')
    ? 'Admin'
    : roleNames?.includes('engineer')
    ? 'Engineer'
    : roleNames?.includes('general')
    ? 'General User'
    : 'Corp User(read only)';

  const title = (
    <div className={styles.title}>
      <Avatar shape="square" size={64} icon={<UserOutlined />} />
      <div className={styles.text}>
        <div>{`${user?.DisplayName}(${user?.Corpid})`}</div>
        <div>{role}</div>
      </div>
    </div>
  );

  const content = (
    <div>
      <Descriptions title="Profile" bordered column={1} style={{ maxWidth: 300 }}>
        <Descriptions.Item label="Name">{user?.DisplayName}</Descriptions.Item>
        <Descriptions.Item label="Email">{`${user?.Corpid}@ebay.com`}</Descriptions.Item>
        <Descriptions.Item label="Username">{user?.Corpid}</Descriptions.Item>
      </Descriptions>
      <Divider />
      <Descriptions title="Preference" column={1} style={{ maxWidth: 500 }}>
        <Descriptions.Item label="UI Theme" labelStyle={{ alignItems: 'center', fontWeight: 500 }}>
          <Radio.Group
            value={preference.theme || 'light'}
            buttonStyle="solid"
            onChange={(e) => {
              dispatch({
                type: 'preference/updatePreference',
                payload: { theme: e.target.value },
              });
            }}
          >
            <Radio.Button value="light">Light</Radio.Button>
            <Radio.Button value="realDark">Dark</Radio.Button>
          </Radio.Group>
        </Descriptions.Item>
        <Descriptions.Item label="Timezone" labelStyle={{ alignItems: 'center', fontWeight: 500 }}>
          <Select
            style={{ width: '100%' }}
            options={tzStrings}
            value={preference.timezone?.value || 'Etc/Greenwich'}
            onSelect={(_: string, option: tzStringItem) => {
              dispatch({
                type: 'preference/updatePreference',
                payload: { timezone: option },
              });
            }}
          />
        </Descriptions.Item>
      </Descriptions>
      <Divider />
    </div>
  );

  return (
    <PageContainer>
      <Card title={title}>{content}</Card>
    </PageContainer>
  );
};

export default UserProfile;
