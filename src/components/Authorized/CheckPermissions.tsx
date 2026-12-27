import type { UserModelState } from '@/models/user';
import { getDvaApp } from '@umijs/max';
import React from 'react';
import PromiseRender from './PromiseRender';

export type IAuthorityType =
  | undefined
  | string
  | string[]
  | Promise<boolean>
  | ((currentButtonAuthority: string | string[]) => IAuthorityType);

/**
 * @en-US
 * General permission check method
 * Common check permissions method
 * @param {Permission judgment} authority
 * @param {Passing components} target
 * @param {no pass components | no pass components} Exception
 * -------------------------------------------------------
 * @zh-CN
 * 通用权限检查方法 Common check permissions method
 *
 * @param { 权限判定 | Permission judgment } authority
 * @param { 通过的组件 | Passing components } target
 * @param { 未通过的组件 | no pass components } Exception
 */
const checkPermissions = <T, K>(
  authority: IAuthorityType,
  target: T,
  Exception: K,
): T | K | React.ReactNode => {
  // No judgment permission. View all by default
  // Retirement authority, return target;
  if (!authority) {
    return target;
  }
  const { currentUser } = getDvaApp()._store.getState().user as UserModelState;
  const currentButtonAuthority =
    currentUser.permissions?.filter((item) => item.type === 'button').map((item) => item.name) ||
    [];
  const currentPageAuthority =
    currentUser.permissions?.filter((item) => item.type === 'page').map((item) => item.url) || [];
  // Array processing
  if (Array.isArray(authority)) {
    if (currentButtonAuthority.some((item) => authority.includes(item))) {
      return target;
    }
    return Exception;
  }
  // Deal with string
  if (typeof authority === 'string') {
    const pageName = new RegExp('/alert.|/inventory.');
    if (currentButtonAuthority.some((item) => authority === item)) return target;
    if (currentPageAuthority.some((item) => authority === item || pageName.test(authority)))
      return target;
    return Exception;
  }
  // Deal with promise
  if (authority instanceof Promise) {
    return <PromiseRender<T, K> ok={target} error={Exception} promise={authority} />;
  }
  // Deal with function
  if (typeof authority === 'function') {
    const bool = authority(currentButtonAuthority);
    // The return value after the function is executed is Promise
    if (bool instanceof Promise) {
      return <PromiseRender<T, K> ok={target} error={Exception} promise={bool} />;
    }
    if (bool) {
      return target;
    }
    return Exception;
  }
  throw new Error('unsupported parameters');
};

export { checkPermissions };

function check<T, K>(authority: IAuthorityType, target: T, Exception: K): T | K | React.ReactNode {
  return checkPermissions<T, K>(authority, target, Exception);
}

export default check;
