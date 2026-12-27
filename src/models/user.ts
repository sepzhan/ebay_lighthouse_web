import type { Effect, Reducer } from 'umi';

import { queryRoleAndPermission } from '@/services/user';

export type CurrentUser = {
  Corpid: string;
  DisplayName: string;
  permissions: Permission[];
  roles: Role[];
};

export type Permission = {
  name: string;
  field_name: string[];
  status: 'Active' | 'Inactive';
  type: 'button' | 'page';
  url: string;
};

export type Role = {
  name: string;
  status: 'Active' | 'Inactive';
  type: string;
};

export type UserModelState = {
  currentUser: CurrentUser;
};

export type UserModelType = {
  namespace: 'user';
  state: UserModelState;
  effects: {
    fetchCurrent: Effect;
  };
  reducers: {
    saveCurrentUser: Reducer<UserModelState>;
  };
};

const UserModel: UserModelType = {
  namespace: 'user',

  state: {
    currentUser: {
      Corpid: '',
      DisplayName: '',
      permissions: [],
      roles: [],
    },
  },

  effects: {
    *fetchCurrent(_, { call, put }) {
      const userCache = localStorage.getItem('currentUser') || '{}';
      try {
        const payload = JSON.parse(userCache);
        if (payload.roles) {
          yield put({
            type: 'saveCurrentUser',
            payload,
          });
        }
      } catch (e) {
        // do nothing
      }

      const response = yield call(queryRoleAndPermission);
      if (response.roles.length >= 0) {
        localStorage.setItem('currentUser', JSON.stringify(response));
      } else {
        localStorage.removeItem('currentUser');
      }
      yield put({
        type: 'saveCurrentUser',
        payload: response,
      });
    },
  },

  reducers: {
    saveCurrentUser(state, action) {
      return {
        ...state,
        currentUser:
          {
            ...action.payload,
            permissions: action.payload.permissions.filter(
              (i: Permission) => i.status !== 'Inactive',
            ),
            DisplayName: action.payload.DisplayName.replace('(AWF)', ''),
          } || {},
      };
    },
  },
};

export default UserModel;
