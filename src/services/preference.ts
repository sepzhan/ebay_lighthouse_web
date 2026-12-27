import request from '@/utils/request';
import type { PreferenceState } from '../models/preference';

export async function queryPreference(): Promise<any> {
  return request('/preference/api/v1/');
}

export async function updatePreference(data: Partial<PreferenceState>) {
  return request.patch('/preference/api/v1/', { data });
}
