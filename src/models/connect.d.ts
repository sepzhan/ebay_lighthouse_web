import type { MenuDataItem, Settings as ProSettings } from '@ant-design/pro-layout';
import { GlobalModelState } from './global';
import type { PreferenceState } from './preference';
import { UserModelState } from './user';

export { GlobalModelState, UserModelState };

export type Loading = {
  global: boolean;
  effects: Record<string, boolean | undefined>;
  models: {
    global?: boolean;
    menu?: boolean;
    setting?: boolean;
    user?: boolean;
    login?: boolean;
  };
};

export type EnvConfig = {
  smartITUrl: string;
  snowUrl: string;
};

export type ConnectState = {
  global: GlobalModelState;
  loading: Loading;
  settings: ProSettings;
  user: UserModelState;
  envConfig: EnvConfig;
  preference: PreferenceState;
};

export type Route = {
  routes?: Route[];
} & MenuDataItem;
