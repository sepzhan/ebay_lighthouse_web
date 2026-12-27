import request from '@/utils/request';

import type { rawQuery } from '@/utils/data';

import { queryItemList, waitTime } from '@/utils/utils';

import type {
  DeviceListItem,
  InterfaceListItem,
  LocationItem,
  ModelBody,
  ModelItem,
  PageType,
  TagBody,
  TagItem,
} from './data';

export const locationUrl = '/lighthouse/api/v1/network/location/';
const tagEnumUrl = {
  location: '/lighthouse/api/v1/network/location-tag/',
  interface: '/lighthouse/api/v1/net_tools/interface-tag/',
  device: '/lighthouse/api/v1/network/device-tag/',
};

export const moduleUrl = '/lighthouse/api/v1/network/module/';
export const moduleReportUrl = '/lighthouse/api/v1/network/report/module/';
export const modelUrl = '/lighthouse/api/v1/network/model/';
export const deviceUrl = '/lighthouse/api/v1/network/device/';
export const interfaceUrl = '/lighthouse/api/v1/net_tools/interface/';
const crDatetimeUrl = '/lighthouse/api/v1/network/device/cr_datetime/';
const opHistoryUrl = '/lighthouse/api/v1/network/device-operation-history/';

// Location API
export async function queryLocation(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  const resp = await queryItemList(locationUrl, params, setCurrentQueries, setHasData);
  resp.data.forEach((item: any) => {
    item.latitude = Number.parseFloat(item.latitude);
    item.longitude = Number.parseFloat(item.longitude);
  });
  return resp;
}

export async function updateLocation(id: number, data: any) {
  return await request.patch(`${locationUrl}${id}/`, { data });
}

export async function createLocation(data: any) {
  return await request.post(locationUrl, { data });
}

export async function deleteLocation(id: number) {
  return await request.delete(`${locationUrl}${id}/`);
}

export async function getNetworkCodeEnum(keyWords?: string) {
  const params: any = { pageSize: 50 };
  if (keyWords) {
    params.network_code__icontains = keyWords;
  }
  const result = await queryItemList(locationUrl, params);
  return result.data.map((item: LocationItem) => ({ label: item.network_code, value: item.id }));
}

// Location Tag API
export async function queryTag(params: rawQuery, currentPage: PageType) {
  return await queryItemList(tagEnumUrl[currentPage], params);
}

export async function getTagEnum(keyWords?: string, currentPage: PageType) {
  const params: any = { pageSize: 50 };
  if (keyWords) {
    params.name__icontains = keyWords;
  }
  const result = await queryItemList(tagEnumUrl[currentPage], params);
  return result.data.map((item: TagItem) => ({ label: item.name, value: item.id }));
}

export async function addTag(data: TagBody, currentPage: PageType) {
  return await request.post(tagEnumUrl[currentPage], { data });
}

export async function deleteTag(id: number, currentPage: PageType) {
  return await request.delete(`${tagEnumUrl[currentPage]}${id}/`);
}

export async function editTag(id: number, currentPage: PageType, data: Partial<TagBody>) {
  return await request.patch(`${tagEnumUrl[currentPage]}${id}/`, { data });
}

// Device API
export async function queryDevice(params: rawQuery, setCurrentQueries?: any, setHasData?: any) {
  return await queryItemList(deviceUrl, params, setCurrentQueries, setHasData);
}

export async function updateDevice(id: number, data: any) {
  return await request.patch(`${deviceUrl}${id}/`, { data });
}

export async function bulkUpdateDevice(data: DeviceListItem[]) {
  return await request.patch(`${deviceUrl}bulk_update/`, { data: data });
}

export async function createDevice(data: any) {
  return await request.post(deviceUrl, { data });
}

export async function deleteDevice(id: number) {
  return await request.delete(`${deviceUrl}${id}/`);
}

export async function getDeviceEnum(
  keyWords?: string,
): Promise<{ label: string; value: number; status: string; serial_number: string }[]> {
  const params: any = { pageSize: 50 };
  if (keyWords) {
    params.name__icontains = keyWords;
  }
  const result = await queryItemList(deviceUrl, params);
  return result.data.map((item: DeviceListItem) => ({
    label: item.name,
    value: item.id,
    status: item.status,
    serial_number: item.serial_number,
  }));
}

export async function getHostnameEnum(
  keyWords?: string,
): Promise<{ label: string; value: number; status: string; serial_number: string }[]> {
  const params: any = { pageSize: 50 };
  if (keyWords) {
    params.name__icontains = keyWords;
  }
  params.status__in = 'maintain,prod';
  params.dev_class__in = 'Cisco IOS Switch,Cisco Catalyst Switch,Arista Switch,Cisco Nexus Switch';
  const result = await queryItemList(deviceUrl, params);
  return result.data.map((item: DeviceListItem) => ({
    label: item.name,
    value: item.name,
    status: item.status,
    serial_number: item.serial_number,
  }));
}
export async function getPortProvisioningSwitch(keyWords?: string): Promise<
  {
    label: string;
    value: number;
    status: string;
    serial_number: string;
    device_type: string;
    device_model: string;
  }[]
> {
  const params: any = { pageSize: 1000 };
  if (keyWords) {
    params.name__icontains = keyWords;
  }
  params.status__in = 'maintain,prod,pre_prod';
  params.dev_class__in =
    'Cisco IOS Switch,Cisco Catalyst Switch,Arista Switch,Cisco Nexus Switch,Cisco IOS XR,Juniper Router,Cisco Router ';
  const result = await queryItemList(deviceUrl, params);
  return result.data.map((item: DeviceListItem) => ({
    label: item.name,
    value: item.name,
    status: item.status,
    serial_number: item.serial_number,
    device_type: item.dev_class,
    device_model: item.device_model__pid,
  }));
}

export async function getCRDatetime(cr_number: string) {
  return await request.get(crDatetimeUrl, { params: { cr_number } });
}

export async function fetchDevice(id: number) {
  return await request.get(`${deviceUrl}${id}/`);
}

// Module API
export async function queryModule(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  return await queryItemList(moduleUrl, params, setCurrentQueries, setHasData);
}

export async function updateModule(id: number, data: any) {
  return await request.patch(`${moduleUrl}${id}/`, { data });
}

// Model API
export async function queryModel(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  return await queryItemList(modelUrl, params, setCurrentQueries, setHasData);
}

export async function getModelEnum(type: 'device' | 'module', keyWords?: string) {
  const params: any = { pageSize: 50, type };
  if (keyWords) {
    params.pid__icontains = keyWords;
  }
  const result = await queryItemList(modelUrl, params);
  return result.data.map((item: ModelItem) => ({ label: item.pid, value: item.id }));
}

export async function addModel(data: ModelBody) {
  return await request.post(modelUrl, { data });
}

export async function deleteModel(id: number) {
  return await request.delete(`${modelUrl}${id}/`);
}

export async function updateModel(id: number, data: Partial<ModelBody>) {
  return await request.patch(`${modelUrl}${id}/`, { data });
}

export async function fetchModel(id: number) {
  return await request.get(`${modelUrl}${id}/`);
}

// Interface API
export async function queryInterface(params: rawQuery, setCurrentQueries?: any, setHasData?: any) {
  return await queryItemList(interfaceUrl, params, setCurrentQueries, setHasData);
}

export async function updateInterface(id: number, data: Partial<InterfaceListItem>) {
  return await request.patch(`${interfaceUrl}${id}/`, { data });
}

// Auto Retrieve device info
export async function autoRetrieveDevice(
  deviceType: 'palo-alto' | 'bigip',
  hostname: string,
  tag?: string,
) {
  const task = await request.post(`/gns_ansible/api/v1/simple/${deviceType}/retrieve_base_info/`, {
    data: { hostname, tag },
  });
  const { task_id } = task;
  return await pollTaskResult(task_id, 30);
}

async function getTaskResult(taskID: string) {
  return await request.get(`/gns_ansible/api/v1/task/result/${taskID}/`);
}

async function _getModel(modelName: string) {
  let models = await getModelEnum('device', modelName);
  // @ts-ignore
  models = models.filter((i) => i.label === modelName);
  let model: number;
  if (models.length > 0) {
    model = models[0].value;
  } else {
    const emptyModel = await getModelEnum('device', 'empty');
    // @ts-ignore
    model = emptyModel.filter((i) => i.label === 'empty')[0].value;
  }
  return model;
}

const handlePanosResult = async (result: any) => {
  return {
    mgmt_ip: result['ip-address'],
    device_model__pid: await _getModel(result.model),
    serial_number: result.serial,
    firmware_version: result['sw-version'],
    mgmt_mac: result['mac-address'],
  };
};

const handleBigipResult = async (result: any) => {
  return {
    mgmt_ip: result.management_address,
    device_model__pid: await _getModel(result.marketing_name),
    serial_number: result.license.serial_number,
    firmware_version: result.software_version,
    mgmt_mac: '',
  };
};

const handleAutoRetrieveResult = async (result: any) => {
  if (result.os === 'panos' || result.os === 'paloalto_panos') {
    return await handlePanosResult(result);
  }
  if (result.os === 'bigip') return await handleBigipResult(result);
  throw new Error(`Unknown OS: ${result.os}`);
};

async function pollTaskResult(taskID: string, maxLoop: number, currentLoop = 0): Promise<any> {
  if (currentLoop > maxLoop) {
    throw new Error('Timeout');
  }
  // sleep 1 second and poll again
  await waitTime(1000);
  const result = await getTaskResult(taskID);
  if (result.state === 'PENDING') {
    return await pollTaskResult(taskID, maxLoop, currentLoop + 1);
  }
  if (result.state === 'FAILURE') {
    throw new Error(result.traceback);
  }
  if (result.state === 'SUCCESS') return await handleAutoRetrieveResult(result.result);
  throw new Error(`Unknown state: ${result.state}`);
}

// device operation history API
export async function queryDeviceOpHistory(params: rawQuery) {
  return await queryItemList(opHistoryUrl, params);
}
