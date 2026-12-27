/**
 * Ant Design Pro v4 use `@ant-design/pro-layout` to handle Layout.
 *
 * @see You can view component api by: https://github.com/ant-design/ant-design-pro-layout
 */
import type {
  MenuDataItem,
  BasicLayoutProps as ProLayoutProps,
  Settings,
} from '@ant-design/pro-layout';
import ProLayout, { DefaultFooter } from '@ant-design/pro-layout';
import React, { useMemo, useRef } from 'react';
import type { Dispatch } from 'umi';
import { Link, connect, history } from 'umi';
import { Result, Button } from 'antd';
import Authorized from '@/components/Authorized';
import RightContent from '@/components/GlobalHeader/RightContent';
import type { ConnectState } from '@/models/connect';
import { getMatchMenu } from '@umijs/route-utils';
import logo from '../assets/logo.png';
import { SVGLogo } from '@/components/Icon';
import { version } from '../../package.json';
import { Outlet, useAppData, useLocation } from 'umi';
import * as allIcons from '@ant-design/icons';

const noMatch = (
  <Result
    status={403}
    title="403"
    subTitle="Sorry, you are not authorized to access this page."
    extra={
      <Button type="primary">
        <Link to="/user/login">Go Login</Link>
      </Button>
    }
  />
);
export type BasicLayoutProps = {
  breadcrumbNameMap: Record<string, MenuDataItem>;
  route: ProLayoutProps['route'] & {
    authority: string[];
  };
  settings: Settings;
  dispatch: Dispatch;
} & ProLayoutProps;
/** Use Authorized check all menu item */

const menuDataRender = (menuList: MenuDataItem[]): MenuDataItem[] => {
  return menuList.map((item) => {
    const localItem = {
      ...item,
      children: item.children ? menuDataRender(item.children) : undefined,
      routes: item.children ? menuDataRender(item.children) : undefined,
    };
    return Authorized.check(item.path, localItem, null) as MenuDataItem;
  });
};

const BasicLayout: React.FC<BasicLayoutProps> = (props) => {
  const {
    dispatch,
    settings,
    location = {
      pathname: '/',
    },
  } = props;
  const { clientRoutes } = useAppData();
  const l = useLocation();
  const children: any = clientRoutes[0].children;
  const newRoute = children[0].children[0];
  newRoute.children.map((item: any) => {
    if (item.icon) {
      item.icon = React.createElement(allIcons[item.icon]);
    }
  });
  const menuDataRef = useRef<MenuDataItem[]>([]);
  const handleMenuCollapse = (payload: boolean): void => {
    if (dispatch) {
      dispatch({
        type: 'global/changeLayoutCollapsed',
        payload,
      });
    }
  };
  // get children authority
  const authorized = useMemo(
    () =>
      getMatchMenu(location.pathname || '/', menuDataRef.current).pop() || {
        authority: undefined,
      },
    [location.pathname],
  );

  return (
    <ProLayout
      logo={logo}
      route={newRoute}
      location={l}
      {...settings}
      onCollapse={handleMenuCollapse}
      onMenuHeaderClick={() => history.push('/')}
      menuItemRender={(menuItemProps, defaultDom) => {
        if (
          menuItemProps.isUrl ||
          !menuItemProps.path ||
          location.pathname === menuItemProps.path
        ) {
          return defaultDom;
        }
        return <Link to={menuItemProps.path}>{defaultDom}</Link>;
      }}
      breadcrumbRender={(routers = []) => {
        return [
          {
            path: '/Home',
            breadcrumbName: 'Home',
          },
          ...routers,
        ];
      }}
      itemRender={(route, params, routes, paths) => {
        const first = routes.indexOf(route) === 0;
        return first ? (
          <Link to={paths.join('/')}>{route.breadcrumbName}</Link>
        ) : (
          <span>{route.breadcrumbName}</span>
        );
      }}
      menuDataRender={menuDataRender}
      rightContentRender={() => <RightContent />}
      postMenuData={(menuData) => {
        menuDataRef.current = menuData || [];
        return menuData || [];
      }}
      footerRender={() => (
        <DefaultFooter
          copyright={`2019-${new Date().getFullYear()} eBay Inc. All Rights Reserved.`}
          links={[
            {
              key: 'version',
              title: `v${version}`,
              href: '/',
              blankTarget: true,
            },
            {
              key: 'logo',
              title: <SVGLogo />,
              href: '/',
              blankTarget: true,
            },
            {
              key: 'help',
              title: 'Get Help',
              href: 'https://hub.corp.ebay.com/site/gns/page/supportpage',
              blankTarget: true,
            },
          ]}
        />
      )}
    >
      <Authorized authority={authorized!.authority} noMatch={noMatch}>
        <Outlet />
      </Authorized>
    </ProLayout>
  );
};

export default connect(({ global, settings }: ConnectState) => ({
  collapsed: global.collapsed,
  settings,
}))(BasicLayout);
