import type { Effect, Reducer } from 'umi';

import { queryConfig } from '@/services/envConfig';

import type { EnvConfig } from './connect';

export type EnvConfigModelType = {
  namespace: 'envConfig';
  state: EnvConfig;
  effects: {
    fetchConfig: Effect;
  };
  reducers: {
    saveEnvConfig: Reducer<EnvConfig>;
  };
};

const EnvConfigModel: EnvConfigModelType = {
  namespace: 'envConfig',

  state: {
    smartITUrl: '',
    snowUrl: '',
  },

  effects: {
    *fetchConfig(_, { call, put }) {
      const response = yield call(queryConfig);
      yield put({
        type: 'saveEnvConfig',
        payload: response,
      });
    },
  },

  reducers: {
    saveEnvConfig(state, action) {
      return {
        ...state,
        smartITUrl: action.payload.smart_it_url,
        snowUrl: action.payload.snow_url,
      };
    },
  },
};

export default EnvConfigModel;
