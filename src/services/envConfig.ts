import request from '@/utils/request';

export async function queryConfig(): Promise<any> {
  return request('/config/api/v1/');
}
