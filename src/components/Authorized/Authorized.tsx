import React from 'react';
import { Result } from 'antd';
import type check from './CheckPermissions';
import { checkPermissions } from './CheckPermissions';
import type { IAuthorityType } from './CheckPermissions';
import type AuthorizedRoute from './AuthorizedRoute';
import type Secured from './Secured';

type AuthorizedProps = {
  authority: IAuthorityType;
  noMatch?: React.ReactNode;
};

type IAuthorizedType = React.FunctionComponent<AuthorizedProps> & {
  Secured: typeof Secured;
  check: typeof check;
  AuthorizedRoute: typeof AuthorizedRoute;
};

const NoMatch = (
  <Result status="403" title="403" subTitle="Sorry, you are not authorized to access this page." />
);

const Authorized: React.FunctionComponent<AuthorizedProps> = ({
  children,
  authority,
  noMatch = null,
}) => {
  const childrenRender: React.ReactNode = typeof children === 'undefined' ? null : children;
  const dom = checkPermissions(authority, childrenRender, noMatch);
  return <>{dom}</>;
};

export { NoMatch };

export default Authorized as IAuthorizedType;
