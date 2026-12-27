import { PreferenceSelector } from '@/utils/selectors';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import type { FormInstance } from 'antd';
import { message } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'umi';
import { deviceTypeEnum, deviceTypeMappingName, regionEnum } from '../const';
import { enumTypeFunc } from '../utils';

import { getOrganizationDevices, getOrganizationNetworks, requestZTOMaintenance } from '../service';

import ProForm, {
  ProFormDateTimePicker,
  ProFormDependency,
  ProFormSelect,
  ProFormTextArea,
} from '@ant-design/pro-form';
import type { ActionType } from '@ant-design/pro-table';
import moment from 'moment';
import type { layoutType } from '../data';
declare type ZTOMaintenanceFormProps = {
  networkNameOptions: Record<string, any>;
  setNetworkNameOptions: (data: Record<string, any>) => void;
  maintenanceActionRef: MutableRefObject<ActionType | undefined>;
  merakiUrl: string;
  orgName?: string;
  showSubmitter: boolean;
  layout: layoutType;
  form: FormInstance;
};
const ZTOMaintenanceFrom: React.FC<ZTOMaintenanceFormProps> = ({
  networkNameOptions,
  setNetworkNameOptions,
  maintenanceActionRef,
  merakiUrl,
  orgName,
  showSubmitter,
  layout,
  form,
}) => {
  const preference = useSelector(PreferenceSelector);
  const backColor = preference?.theme === 'light' ? 'white' : 'black';
  const [deviceEnum, setDeviceEnum] = useState<Record<string, any>>({});
  const [devices, setDevices] = useState<[]>([]);
  const [deviceType, setDeviceType] = useState<string>('');
  const [networkID, setNetworkID] = useState<string[]>([]);

  const getDeviceNameOptions = (res) => {
    const resWithNetworkName = res.filter((r) => networkID.includes(r.networkId));
    const resWithProd = resWithNetworkName.filter((r) => r.tags.includes('Prod'));
    const deviceTypeFiltered = form.getFieldValue('device_type');
    const roleTag = deviceTypeMappingName[`${deviceTypeFiltered}`];
    if (deviceTypeFiltered === 'MX') {
      const result = resWithProd.filter((r) => r.tags.includes(roleTag));
      return enumTypeFunc(result);
    } else if (deviceTypeFiltered === 'Switch (with AP)') {
      const result = resWithProd.filter((item) => item.tags.some((tag) => roleTag.includes(tag)));
      return enumTypeFunc(result);
    } else {
      return enumTypeFunc(resWithProd);
    }
  };

  useEffect(() => {
    form.setFieldsValue({ orgName: orgName });
    if (merakiUrl !== '') {
      getOrganizationNetworks(merakiUrl).then((networks) => {
        const result = networks.filter((item: any) => item.tags.includes('PROD'));
        setNetworkNameOptions(enumTypeFunc(result));
      });
      getOrganizationDevices(merakiUrl).then((res) => {
        if (res.length > 0) {
          setDevices(res);
          const options = enumTypeFunc(res.filter((r) => r.name && r.name !== ''));
          setDeviceEnum(options);
        }
      });
    }
  }, [merakiUrl]);

  useEffect(() => {
    setDeviceEnum(getDeviceNameOptions(devices));
  }, [deviceType, networkID]);

  const handleSubmit = async (value) => {
    if (!value.network_name && !value.region) {
      return message.error('User should choose "Maintain a Region" or "Network Name"');
    }
    if (
      (value.device_type === 'MX' || value.device_type === 'Switch (with AP)') &&
      (!value.device_name || value.device_name.length === 0)
    ) {
      return message.error(
        'User should choose "device name" if MX or Switch (with AP) is selected in Device Type',
      );
    }
    const result = { ...value };
    result.plan_start_at = moment(value.plan_start_at).utc().format();
    result.plan_end_at = moment(value.plan_end_at).utc().format();
    await requestZTOMaintenance(result);
    maintenanceActionRef.current?.reload();
  };
  return (
    <ProForm
      layout={layout}
      style={{ backgroundColor: backColor, padding: 20, marginBottom: 20 }}
      form={form}
      initialValues={{
        device_type: form.getFieldValue('region') ? 'AP' : '',
      }}
      onFinish={async (value) => await handleSubmit(value)}
      submitter={showSubmitter}
    >
      {orgName && <ProFormSelect name="orgName" label="Org Name" disabled={true} />}
      <ProFormDependency name={['region']}>
        {({ region }) => (
          <ProFormSelect
            name="network_name"
            label="Network Name"
            valueEnum={networkNameOptions}
            placeholder="Multi-Select"
            mode="multiple"
            disabled={region}
            width={170}
            fieldProps={{
              onChange: (value) => {
                const optionResult = Object.keys(networkNameOptions).map(
                  (options) => networkNameOptions[options],
                );
                const result = optionResult
                  .filter((option) => value.includes(option.text))
                  .map((option) => option.id);
                setNetworkID(result);
              },
            }}
          />
        )}
      </ProFormDependency>
      <ProFormDependency name={['network_name']}>
        {({ network_name }) => {
          return (
            <ProFormSelect
              label="Maintain a Region(AP only)"
              name="region"
              valueEnum={regionEnum}
              disabled={network_name && network_name.length > 0}
              width={170}
              fieldProps={{
                style: { marginBottom: 10 },
                onSelect: () => {
                  setDeviceType('AP');
                  form.setFieldsValue({ device_type: 'AP', device_name: [] });
                },
              }}
            />
          );
        }}
      </ProFormDependency>
      <ProFormDateTimePicker
        name="plan_start_at"
        label="Start Time"
        initialValue={moment()}
        width={200}
        fieldProps={{
          showTime: true,
          onOk: () => {},
          getPopupContainer: (trigger) => trigger.parentElement as HTMLElement,
          onChange: (date) => {
            if (date && Math.abs(moment().diff(date, 'seconds')) < 5) {
              form.setFieldsValue({ plan_start_at: moment() });
            }
          },
        }}
        rules={[
          { required: true },
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();
              if (value < moment())
                return Promise.reject(new Error('Start Time must be later than current time'));
              return Promise.resolve();
            },
          },
        ]}
      />
      <ProFormDependency name={['plan_start_at']}>
        {({ plan_start_at }) => {
          return (
            <ProFormDateTimePicker
              name="plan_end_at"
              label="End Time"
              initialValue={plan_start_at ? moment(plan_start_at) : moment()}
              width={200}
              fieldProps={{
                showTime: true,
                onOk: () => {},
                getPopupContainer: (trigger) => trigger.parentElement as HTMLElement,
                onChange: (date) => {
                  if (date && Math.abs(moment().diff(date, 'seconds')) < 5) {
                    form.setFieldsValue({ plan_end_at: moment() });
                  }
                },
              }}
              rules={[
                { required: true },
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve();
                    if (!plan_start_at) return Promise.resolve();
                    if (value < moment(plan_start_at))
                      return Promise.reject(new Error('End Time must be later than Start Time'));
                    const sixMonthsLater = moment(plan_start_at).add(6, 'months');
                    if (value > sixMonthsLater)
                      return Promise.reject(new Error('Cannot exceed six months'));
                    return Promise.resolve();
                  },
                },
              ]}
            />
          );
        }}
      </ProFormDependency>
      <ProFormDependency name={['region']}>
        {({ region }) => {
          return (
            <ProFormSelect
              label="Device Type"
              name="device_type"
              placeholder="Single-Select"
              valueEnum={deviceTypeEnum}
              rules={[{ required: true, message: 'please select' }]}
              disabled={region}
              width={150}
              tooltip={{
                title: 'AP is maintained at site level.',
                icon: <ExclamationCircleOutlined />,
              }}
              fieldProps={{
                onSelect: (value: string) => {
                  setDeviceType(value);
                  if (value === 'Whole Network' || value === 'AP') {
                    form.setFieldsValue({ device_name: [] });
                  }
                },
              }}
            />
          );
        }}
      </ProFormDependency>
      <ProFormDependency name={['device_type']}>
        {({ device_type }) => {
          return (
            <ProFormSelect
              label="Device Name"
              name="device_name"
              params={{ device_type }}
              placeholder="Multi-Select"
              mode="multiple"
              width={150}
              disabled={device_type === 'Whole Network' || device_type === 'AP'}
              valueEnum={deviceEnum}
              fieldProps={{
                style: { marginBottom: layout === 'inline' ? 10 : 0 },
              }}
            />
          );
        }}
      </ProFormDependency>
      <ProFormTextArea
        name="business_justification"
        label="Business Justification"
        width="xl"
        placeholder="Describe maintenance details, CHG# and/or other useful information."
        rules={[{ required: true }]}
      />
    </ProForm>
  );
};

export default ZTOMaintenanceFrom;
