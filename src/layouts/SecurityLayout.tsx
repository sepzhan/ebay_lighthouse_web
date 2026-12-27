import React from 'react';
import { PageLoading } from '@ant-design/pro-layout';
import type { ConnectProps } from 'umi';
import { connect } from 'umi';
import type { ConnectState } from '@/models/connect';
import type { CurrentUser } from '@/models/user';
import UnauthorizedPage from '@/pages/403';
import { Outlet } from 'umi';

type SecurityLayoutProps = {
  loading?: boolean;
  currentUser?: CurrentUser;
} & ConnectProps;

type SecurityLayoutState = {
  isReady: boolean;
};

class SecurityLayout extends React.Component<SecurityLayoutProps, SecurityLayoutState> {
  state: SecurityLayoutState = {
    isReady: false,
  };

  componentDidMount() {
    this.setState({
      isReady: true,
    });
    const { dispatch } = this.props;
    if (dispatch) {
      dispatch({
        type: 'user/fetchCurrent',
      });
      dispatch({
        type: 'preference/fetchCurrent',
      });
      dispatch({
        type: 'envConfig/fetchConfig',
      });
    }
  }

  render() {
    const { isReady } = this.state;
    const { loading, currentUser } = this.props;
    const isLogin = currentUser?.Corpid;
    if ((!isLogin && loading) || !isReady) {
      return <PageLoading />;
    }
    if (!isLogin && window.location.pathname !== '/auth/login') {
      return <div />;
    }
    if (isLogin && currentUser?.roles.length === 0) {
      return <UnauthorizedPage />;
    }
    return <Outlet />;
  }
}

export default connect(({ user, loading, envConfig }: ConnectState) => ({
  currentUser: user.currentUser,
  loading: loading.models.user,
  envConfig,
}))(SecurityLayout);
