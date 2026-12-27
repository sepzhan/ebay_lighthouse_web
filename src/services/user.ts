import request from '@/utils/request';

export async function queryUser(): Promise<any> {
  return request('/auth/user/');
}

export async function queryRoleAndPermission(): Promise<any> {
  return request('/auth/user/role/');
}
