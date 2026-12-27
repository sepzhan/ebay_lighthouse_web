import { Maintenance, Moon, Sunshine } from '@/components/Icon';
import type { ConnectState } from '@/models/connect';
import type { PreferenceState } from '@/models/preference';
import type { CurrentUser } from '@/models/user';
import { updateTheme } from '@/utils/theme';
import { Switch, Tooltip } from 'antd';
import moment from 'moment-timezone';
import React, { useCallback, useEffect, useState } from 'react';
import type { ConnectProps } from 'umi';
import { connect, Link } from 'umi';
import type { DefaultSettings } from '../../../config/defaultSettings';
import Avatar from './AvatarDropdown';
import type { NoticeType } from './data';
import styles from './index.less';
import { getNoticeDetail } from './service';

export type GlobalHeaderRightProps = {
  currentUser?: CurrentUser;
  preference?: PreferenceState;
  settings?: DefaultSettings;
} & Partial<ConnectProps>;

const GlobalHeaderRight: React.SFC<GlobalHeaderRightProps> = (props) => {
  const { settings, dispatch, currentUser, preference } = props;
  const [notice, setNotice] = useState<NoticeType>({});
  const theme = window.localStorage.getItem('localTheme')
    ? window.localStorage.getItem('localTheme')
    : preference?.theme || 'light';
  const roles = currentUser?.roles;
  const roleNames = roles?.map((item) => item.name);
  const role = roleNames?.includes('admin')
    ? 'Admin'
    : roleNames?.includes('engineer')
    ? 'Engineer'
    : roleNames?.includes('general')
    ? 'General User'
    : 'Corp User(read only)';

  let className = styles.right;

  if (theme === 'realDark' && settings?.layout === 'top') {
    className = `${styles.right}  ${styles.dark}`;
  }

  let color = theme === 'light' ? '#f0f2f5' : '#000000';
  const element = document.getElementById('root');
  element.style.backgroundColor = color;
  const changeTheme = useCallback(
    (checked: boolean) => {
      const newTheme = checked ? 'light' : 'realDark';
      color = checked ? '#f0f2f5' : '#000000';
      window.localStorage.setItem('localTheme', newTheme);
      if (dispatch) {
        dispatch({
          type: 'preference/updatePreference',
          payload: { theme: newTheme },
        });
      }
      element.style.backgroundColor = color;
    },
    [dispatch],
  );

  useEffect(() => {
    if (theme === 'realDark') {
      updateTheme(theme);
    }
  }, [dispatch]);
  useEffect(() => {
    const intervalId = setInterval(
      () =>
        getNoticeDetail().then((res) => {
          setNotice(res.results[0] ? res.results[0] : {});
        }),
      15000,
    );
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    moment.tz.setDefault(preference?.timezone.value);
  }, [preference?.timezone]);

  const timezone = /\((.+?)\)/.exec(preference?.timezone.label || '');
  let timezoneLabel;
  if (timezone) {
    // eslint-disable-next-line prefer-destructuring
    timezoneLabel = timezone[1];
  } else {
    timezoneLabel = '';
  }
  const text = <div>{notice.notice_detail ? notice.notice_detail.join(', ') : ''}</div>;
  const isCurrentTimeInRange = (start: string, end: string) => {
    const now = new Date();
    const startTime = new Date(start);
    const endTime = new Date(end);
    return now >= startTime && now <= endTime;
  };

  return (
    <div className={className}>
      {isCurrentTimeInRange(notice.display_start, notice.display_end) ? (
        <span className={styles.notice}>
          <Tooltip placement="bottomLeft" title={text}>
            <div style={{ display: 'flex', cursor: 'pointer' }}>
              <span style={{ marginTop: 10 }}>
                <Maintenance />
                <span
                  style={{
                    display: 'inline-block',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: 'red',
                    marginBottom: 20,
                  }}
                />
              </span>
              <span style={{ marginLeft: 5 }}>{notice.notice_summary}</span>
            </div>
          </Tooltip>
        </span>
      ) : (
        ''
      )}
      <Link to="/user">
        <Avatar />
      </Link>
      <span className={styles.item}>{role}</span>
      <span className={styles.item}>{timezoneLabel}</span>
      <span className={styles.item}>
        <Switch
          checkedChildren={<Sunshine />}
          unCheckedChildren={<Moon />}
          checked={theme === 'light'}
          onChange={changeTheme}
        />
      </span>
    </div>
  );
};

export default connect(({ settings, user, preference }: ConnectState) => ({
  settings,
  preference,
  currentUser: user.currentUser,
  // @ts-ignore
}))(GlobalHeaderRight);
