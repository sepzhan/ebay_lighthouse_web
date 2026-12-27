import { createSelector } from 'reselect';
import type { ConnectState } from '@/models/connect';

const PermissionSelector = createSelector(
  (state: ConnectState) => state.user,
  (user) => user.currentUser.permissions?.map((item) => item.name),
);

const EditableFieldSelector = createSelector(
  (state: ConnectState) => state.user,
  (user) =>
    user.currentUser.permissions?.reduce(
      (pre, curr) => ({ ...pre, [curr.name]: curr.field_name }),
      {},
    ),
);

const EnvConfigSelector = createSelector(
  (state: ConnectState) => state.envConfig,
  (envConfig) => envConfig,
);

const PreferenceSelector = createSelector(
  (state: ConnectState) => state.preference,
  (preference) => preference,
);

const UserSelector = createSelector(
  (state: ConnectState) => state.user,
  (user) => user.currentUser,
);

export {
  PermissionSelector,
  EditableFieldSelector,
  EnvConfigSelector,
  PreferenceSelector,
  UserSelector,
};
