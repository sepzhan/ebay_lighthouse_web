import { queryPreference, updatePreference } from '@/services/preference';
import { updateTheme } from '@/utils/theme';
import type { ColumnsState } from '@ant-design/pro-table';
import moment from 'moment-timezone';
import type { Effect, Reducer } from 'umi';

export type PreferenceState = {
  timezone: { label: string; value: string };
  theme: 'realDark' | 'light';
  alertConsoleColumnMap: Record<string, ColumnsState>;
  alertConsolePageSize: number;
  selfHealingColumnMap: Record<string, ColumnsState>;
  selfHealingPageSize: number;
  locationColumnMap: Record<string, ColumnsState>;
  deviceColumnMap: Record<string, Record<string, ColumnsState>>;
  moduleColumnMap: Record<string, ColumnsState>;
  interfaceColumnMap: Record<string, ColumnsState>;
  quickMacSearchColumnMap: Record<string, ColumnsState>;
  quickAllowListColumnMap: Record<string, ColumnsState>;
  endPointOwnerSearchColumnMap: Record<string, ColumnsState>;
  portProvisioningColumnMap: Record<string, ColumnsState>;
  workflowDashboardColumnMap: Record<string, ColumnsState>;
  ztoProvisioningColumnMap: Record<string, ColumnsState>;
  devicePageSize: number;
  locationPageSize: number;
  modulePageSize: number;
  interfacePageSize: number;
  certRenewPageSize: number;
  portProvisioningPageSize: number;
  ztoProvisioningPageSize: number;
  workflowDashboardPageSize: number;
  ztoMaintenancePageSize: number;
};

export type PreferenceModelType = {
  namespace: 'preference';
  state: PreferenceState;
  effects: {
    fetchCurrent: Effect;
    updatePreference: Effect;
  };
  reducers: {
    savePreference: Reducer<PreferenceState>;
  };
};

const PreferenceModel: PreferenceModelType = {
  namespace: 'preference',

  state: {
    timezone: {
      label: '(GMT+00:00) UTC',
      value: 'UTC',
    },
    theme: 'light',
    alertConsoleColumnMap: {
      first_alert_time: {
        show: false,
      },
      recovered: {
        show: false,
      },
      last_operator: {
        show: false,
      },
      id: {
        show: false,
      },
    },
    alertConsolePageSize: 10,
    selfHealingColumnMap: {},
    selfHealingPageSize: 10,
    locationColumnMap: {},
    deviceColumnMap: {},
    moduleColumnMap: {},
    quickMacSearchColumnMap: {},
    quickAllowListColumnMap: {},
    interfaceColumnMap: {},
    portProvisioningColumnMap: {},
    workflowDashboardColumnMap: {},
    ztoProvisioningColumnMap: {},
    devicePageSize: 10,
    locationPageSize: 10,
    modulePageSize: 10,
    interfacePageSize: 10,
    certRenewPageSize: 10,
    portProvisioningPageSize: 10,
    ztoProvisioningPageSize: 10,
    workflowDashboardPageSize: 10,
    ztoMaintenancePageSize: 10,
  },

  effects: {
    *fetchCurrent(_, { call, put }) {
      const response = yield call(queryPreference);
      yield put({
        type: 'savePreference',
        payload: response,
      });
    },
    *updatePreference({ payload }, { put }) {
      yield put({
        type: 'savePreference',
        payload,
      });
      updatePreference(payload);
    },
  },

  reducers: {
    savePreference(state, action) {
      // update timezone
      if (action.payload.timezone && state?.timezone?.value !== action.payload.timezone?.value) {
        moment.tz.setDefault(action.payload.timezone?.value);
      }
      // update theme
      if (action.payload.theme && state?.theme !== action.payload.theme) {
        updateTheme(action.payload.theme);
      }
      return {
        ...state,
        ...action.payload,
      };
    },
  },
};

export default PreferenceModel;
