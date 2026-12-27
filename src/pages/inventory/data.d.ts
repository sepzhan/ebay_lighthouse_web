export declare type LocationItem = {
  id: number;
  network_code: string;
  tags: LocationTag[];
  tag_ids: number[];
  created_at: string | Date;
  last_updated: string | Date;
  region: string;
  city: string;
  wpr_code: string;
  site_location_code: string;
  dc_env: string;
  address: string;
  work_hours: string;
  contact_name: string;
  contact_email: string;
  contact_group: string;
  longitude: number;
  latitude: number;
  annotation: string;
};

export declare type TagItem = {
  id: number;
  name: string;
  description: string;
};

export interface TagBody {
  name: string;
  description: string;
}

export declare type DeviceListItem = {
  id: number;
  name: string;
  dev_class: string;
  serial_number: string;
  cr_end_datetime: null | string | Date;
  cr_number: string;
  cr_start_datetime: null | string | Date;
  created_at: string | Date;
  last_updated: string | Date;
  description: string;
  device_model: number;
  device_model__pid: string;
  firmware_version: string;
  licenses: any[];
  location: null | number;
  location__network_code: null | string;
  location__region: null | string;
  mgmt_ip: string;
  mgmt_mac: string;
  snmp_version: string;
  status: 'prod' | 'pre_prod' | 'maintain' | 'decom' | 'dispose';
  vendor: string;
  tags: TagItem[];
  tag_ids: number[];
};

export declare type DeviceDetail = DeviceListItem & {
  module_num: number;
  interface_num: number;
  switch_connected_ap_num: number;
  wlc_connected_ap_num: number;
};

export declare type ModuleListItem = {
  id: number;
  device: number;
  model: number;
  created_at: string | Date;
  device: number;
  device__device_model__pid: string;
  device__name: string;
  is_missing: boolean;
  last_updated: string | Date;
  model: number;
  model__eol: null | string | Date;
  model__eos: null | string | Date;
  model__eosw: null | string | Date;
  model__eovs: null | string | Date;
  model__pid: string;
  name: string;
  replacement: string;
  serial_number: string;
  status: 'prod' | 'pre_prod' | 'maintain' | 'decom' | 'dispose';
};

export declare type ModelBody = {
  pid: string;
  type: 'device' | 'module';
  eol?: string;
  eos?: string;
  eovs?: string;
  eosw?: string;
};

export declare type ModelItem = {
  id: number;
  pid: string;
  type: 'device' | 'module';
  eol: string | null | Date;
  eos: string | null | Date;
  eovs: string | null | Date;
  eosw: string | null | Date;
  created_at: string | null | Date;
  last_updated: string | null | Date;
};

export declare type InterfaceListItem = {
  id: number;
  ad_status: boolean;
  description: string;
  device_name: string;
  duplex: null | string;
  l2_type: 'trunk' | 'access';
  last_updated: string | Date;
  layer: 'L2' | 'L3';
  location: string;
  mac_addr: string;
  ip_addr: string;
  module: null;
  name: string;
  op_status: boolean;
  speed: string | null;
  type: 'physical' | 'logical';
  vlan_list: null | string;
  is_maintain: boolean;
  cr_number: string;
  cr_end_datetime: null | string | Date;
};

export interface DeviceOpHistory {
  created_at: string | Date;
  user: string;
  operation: 'Add' | 'Update';
  operation_history: {
    old: Record<string, any>;
    new: Record<string, any>;
    change: null | string[];
  };
}

declare type PageType = 'location' | 'device' | 'interface';
