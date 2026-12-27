import request from '@/utils/request';

export const noticeUrl = '/lighthouse/api/v1/alert/maintenance_notice/?ordering=-created_at';

export async function getNoticeDetail() {
  return await request.get(`${noticeUrl}`);
}
