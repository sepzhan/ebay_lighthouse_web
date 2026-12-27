import { PreferenceSelector } from '@/utils/selectors';
import { DeleteOutlined } from '@ant-design/icons';
import type { ActionType } from '@ant-design/pro-table';
import { Button, Form, Input, message, notification, Select, Space, Spin } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'umi';
import {
  configureData,
  configureWanInitialValues,
  mappingLabels,
  networkTierOptions,
  regionOptions,
} from '../const';
import type { ZTOFunctionType } from '../data';
import {
  claimNetworkDevices,
  getMerakiOrgID,
  getOrganizationDevices,
  getOrganizationNetworks,
  queryValidNetworkNames,
  requestZTOAddAccessSwitch,
  requestZTOCreateNetwork,
} from '../service';
import {
  checkDuplicatedHostname,
  checkHostnames,
  filterData,
  handleDhcpEnabledData,
  handleResWithoutId,
  modelValidate,
  validateHostnameFunc,
  validateIPFunc,
} from '../utils';
import ConfigureQueryItems from './configureQueryItems';

const { TextArea } = Input;

declare type ZTOPortProvisioningQueryProps = {
  ztoActionRef: MutableRefObject<ActionType | undefined>;
};

const ZTOPortProvisioningQuery: React.FC<ZTOPortProvisioningQueryProps> = ({ ztoActionRef }) => {
  const [selectFunc, setSelectFunc] = useState<ZTOFunctionType>(null);
  const [showHostnameMapping, setShowHostnameMapping] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const preference = useSelector(PreferenceSelector);
  const [form] = Form.useForm();
  const verticalLayout = { labelCol: { span: 24 }, wrapperCol: { span: 24 } };
  const [merakiUrl, setMerakiUrl] = useState<string>('');
  const [defaultData, setDefaultData] = useState<any>({});
  const [hostnameInInventory, setHostnameInInventory] = useState<string[]>([]);
  const [networkOptions, setNetworkOptions] = useState<{ label: string; value: string }[]>([]);
  const backColor = useMemo(
    () => (preference?.theme === 'light' ? 'white' : 'black'),
    [preference],
  );
  useEffect(() => {
    getMerakiOrgID().then((res) => {
      const url = `/lighthouse_flow/api/v1/zto/proxy/organizations/${res[0].id}`;
      setMerakiUrl(url);
      const networkDefaultData = [
        { orgName: res[0].name, network_name: '', region: '', network_tier: 'HA-SILVER' },
      ];
      const data = {
        selectFunc,
        network: networkDefaultData,
        ...configureWanInitialValues,
      };
      form.setFieldsValue(data);
      setDefaultData(data);
      getOrganizationNetworks(url).then((networks) => {
        if (selectFunc === 'create_network') {
          const options = networks.map((r: any) => ({ label: r.name, value: r.name }));
          setNetworkOptions(options);
        }
      });
      queryValidNetworkNames({
        operation_type: 'Create Network',
        is_network_name_valid: true,
        ordering: 'network_name',
        no_pagination: true,
      }).then((networks) => {
        if (selectFunc === 'add_access_switch') {
          const options = networks.map((r: any) => ({
            label: r.network_name,
            value: r.network_name,
          }));
          setNetworkOptions(options);
        }
      });
    });
  }, [selectFunc]);

  const claimDeviceAction = useCallback(
    async (ordersNeedClaimed: string[], serialsNeedClaimed: string[]) => {
      try {
        await claimNetworkDevices({
          orders: ordersNeedClaimed,
          serials: serialsNeedClaimed,
          merakiUrl,
        });
      } catch (e) {
        if (e.name === 'Http400') {
          notification.error({ message: e.info.errors[0], duration: 0 });
        }
        setLoading(false);
      }
    },
    [merakiUrl],
  );
  const checkDevice = useCallback(
    async (claimOrders: any, claimSerials: any) => {
      const claimedRes = await getOrganizationDevices(merakiUrl);
      const dataNeedSubmit = claimedRes.filter((c) => c.networkId === null);
      return handleResWithoutId(
        dataNeedSubmit.filter(
          (d) => claimOrders.includes(d.orderNumber) || claimSerials.includes(d.serial),
        ),
      );
    },
    [merakiUrl],
  );

  const validateIp = () => {
    if (selectFunc !== 'create_network') return;
    const devices = [
      { name: 'ZR01', config: handleDhcpEnabledData(form.getFieldValue('zr01_wan1_config')[0]) },
      { name: 'ZR02', config: handleDhcpEnabledData(form.getFieldValue('zr02_wan1_config')[0]) },
    ];
    for (const device of devices) {
      const { name, config } = device;
      const { mx_static_ip, gateway_ip, subnet_mask } = config;
      if (validateIpNotEmpty(mx_static_ip, gateway_ip, subnet_mask)) {
        const errorMessage = validateIPFunc(mx_static_ip, gateway_ip, subnet_mask);
        if (errorMessage) {
          message.error(`${name}: ${errorMessage}`);
          return;
        }
      }
    }
  };

  const hostnameMapping = useCallback(async () => {
    validateIp();
    const claimContent = form.getFieldValue('claim_oid_or_sn_list');
    if (!claimContent) return message.error('Claim devices cannot be empty');
    try {
      setLoading(true);
      const res = await getOrganizationDevices(merakiUrl);
      const hostnamesExist = res.filter((r) => r.networkId).map((r) => r.name);
      setHostnameInInventory(hostnamesExist);
      const claimDevice = claimContent.split('\n');
      const r = filterData(res, claimDevice);
      const { claimOrders, claimSerials, ordersNeedClaimed, serialsNeedClaimed } = r;

      if (ordersNeedClaimed.length || serialsNeedClaimed.length) {
        await claimDeviceAction(ordersNeedClaimed, serialsNeedClaimed);
      }

      const result = await checkDevice(claimOrders, claimSerials);
      if (result.length > 0) {
        form.setFieldsValue({ claim_device_list: result });
        setShowHostnameMapping(true);
      }
      setLoading(false);
    } catch (e) {}
  }, [checkDevice, claimDeviceAction, form, merakiUrl]);

  const cancelRequest = useCallback(() => {
    setSelectFunc(null);
    setShowHostnameMapping(false);
    form.setFieldsValue(defaultData);
  }, [defaultData, form]);
  const handleSubmit = useCallback(async () => {
    const hostnameData = form.getFieldValue('claim_device_list').map((f) => f.hostname);
    const zr01 = handleDhcpEnabledData(form.getFieldValue('zr01_wan1_config')[0]);
    const zr02 = handleDhcpEnabledData(form.getFieldValue('zr02_wan1_config')[0]);
    if (selectFunc === 'create_network') {
      const hostnamesMissing = checkHostnames(hostnameData);
      if (hostnamesMissing.length > 0)
        return message.error(`Please check hostname: missing ${hostnamesMissing.join(',')}.`);
      const validateZr01IPMessage = validateIPFunc(
        zr01.mx_static_ip,
        zr01.gateway_ip,
        zr01.subnet_mask,
      );
      const validateZr02IPMessage = validateIPFunc(
        zr02.mx_static_ip,
        zr02.gateway_ip,
        zr02.subnet_mask,
      );
      if (validateZr01IPMessage !== '') {
        return message.error(`ZR01:${validateZr01IPMessage}`);
      }
      if (validateZr02IPMessage !== '') {
        return message.error(`ZR02:${validateZr02IPMessage}`);
      }
    }

    const hostnamesDuplicated = checkDuplicatedHostname(hostnameData);
    if (hostnamesDuplicated) return message.error('Duplicate hostname.');

    const data = {
      ...form.getFieldValue('network')[0],
      zr01_wan1_config: zr01,
      zr02_wan1_config: zr02,
      claim_oid_or_sn_list: form.getFieldValue('claim_oid_or_sn_list').split('\n'),
      claim_device_list: form.getFieldValue('claim_device_list'),
    };

    try {
      setLoading(true);
      cancelRequest();
      if (selectFunc === 'create_network') {
        await requestZTOCreateNetwork(data);
      }
      if (selectFunc === 'add_access_switch') {
        await requestZTOAddAccessSwitch(data);
      }
      ztoActionRef.current?.reload();
      setLoading(false);
    } catch (e) {}
  }, [checkHostnames, cancelRequest, form, selectFunc, ztoActionRef]);
  return (
    <Spin spinning={loading}>
      <Form
        form={form}
        name="zto_port_provisioning_form"
        autoComplete="off"
        style={{ backgroundColor: `${backColor}`, padding: 20, marginBottom: 20 }}
        onFinish={handleSubmit}
      >
        <Form.Item name="selectFunc" label="Choose an Action">
          <Select
            placeholder="Please select"
            style={{ width: 200 }}
            options={[
              { label: 'Create Network', value: 'create_network' },
              { label: 'Add Access Switch', value: 'add_access_switch' },
            ]}
            onSelect={(value: ZTOFunctionType) => setSelectFunc(value)}
          />
        </Form.Item>
        {(selectFunc === 'create_network' || selectFunc === 'add_access_switch') && (
          <Form.List name="network">
            {(networkData) => (
              <>
                {networkData.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 20 }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'orgName']}
                      style={{ marginBottom: 0 }}
                      label="Org Name"
                      rules={[{ required: true, message: 'Please Enter' }]}
                    >
                      <Select style={{ width: 140 }} disabled={true} />
                    </Form.Item>
                    {selectFunc === 'add_access_switch' && (
                      <Form.Item
                        {...restField}
                        name={[name, 'network_name']}
                        rules={[{ required: true, message: 'Please Enter' }]}
                        style={{ marginBottom: 0, width: 400 }}
                        label="Network Name"
                      >
                        <Select placeholder="Please select" options={networkOptions} showSearch />
                      </Form.Item>
                    )}

                    {selectFunc === 'create_network' && (
                      <>
                        <Form.Item
                          {...restField}
                          name={[name, 'network_name']}
                          rules={[
                            { required: true, message: 'Please Enter' },
                            {
                              validator: async (_, value) => {
                                if (!value) return Promise.resolve();
                                if (/\s/.test(value))
                                  return Promise.reject(new Error('Please enter without space'));
                                const existedName = networkOptions.filter(
                                  (item: any) => item.value === value,
                                );
                                if (existedName.length > 0)
                                  return Promise.reject(
                                    new Error('Network name has already been taken'),
                                  );
                              },
                            },
                          ]}
                          style={{ marginBottom: 0 }}
                          label="Network Name"
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'region']}
                          rules={[{ required: true, message: 'Please enter' }]}
                          style={{ marginBottom: 0 }}
                          label="Region"
                        >
                          <Select
                            placeholder="Please select"
                            style={{ width: 140 }}
                            options={regionOptions}
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'network_tier']}
                          rules={[{ required: true }]}
                          style={{ marginBottom: 0 }}
                          label="Network Tier"
                        >
                          <Select
                            disabled={true}
                            style={{ width: 140 }}
                            options={networkTierOptions}
                          />
                        </Form.Item>
                      </>
                    )}
                  </Space>
                ))}
              </>
            )}
          </Form.List>
        )}
        {selectFunc === 'create_network' && (
          <ConfigureQueryItems configureData={configureData} required={true} />
        )}
        {(selectFunc === 'create_network' || selectFunc === 'add_access_switch') && (
          <Form.Item
            name="claim_oid_or_sn_list"
            rules={[{ required: true, message: 'Please enter' }]}
            label={<span style={{ fontWeight: 'bold' }}>Claim Device</span>}
            {...verticalLayout}
          >
            <TextArea
              placeholder="Enter order numbers (for new devices) or serial numbers (for reused C9300s) - one per line."
              rows={4}
              style={{ width: 620, marginRight: 10 }}
              onChange={(v) => {
                form.setFieldsValue({ claim_oid_or_sn_list: v.target.value.trim() });
                setShowHostnameMapping(false);
                form.setFieldsValue({ claim_device_list: [] });
              }}
            />
            <Button
              type="primary"
              style={{ marginRight: 10 }}
              onClick={async () => hostnameMapping()}
            >
              Hostname Mapping
            </Button>
            <Button onClick={() => cancelRequest()}>Cancel</Button>
          </Form.Item>
        )}
        {showHostnameMapping && (
          <div>
            <Form.List name="claim_device_list">
              {(fields, { remove }) => (
                <>
                  <div style={{ display: 'flex', fontWeight: 'bold', marginLeft: 20 }}>
                    {mappingLabels.map((item) => (
                      <div
                        key={item}
                        style={{
                          width: 140,
                          marginRight: 7,
                          marginBottom: 10,
                          textAlign: 'center',
                        }}
                      >
                        {item === 'Hostname' && (
                          <span style={{ color: '#ff4d4f', fontSize: 12 }}>* </span>
                        )}
                        {item}
                      </div>
                    ))}
                  </div>
                  {fields.map(({ key, name, ...restField }, index) => (
                    <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <DeleteOutlined
                        onClick={() => {
                          if (fields.length > 1) {
                            remove(name);
                          }
                        }}
                      />
                      <Form.Item
                        {...restField}
                        name={[name, 'order_number']}
                        style={{ marginBottom: 0, width: 140 }}
                      >
                        <Input disabled={true} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'model']}
                        style={{ marginBottom: 0, width: 140 }}
                      >
                        <Input disabled={true} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'mac_address']}
                        style={{ marginBottom: 0, width: 140 }}
                      >
                        <Input disabled={true} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'serial_number']}
                        style={{ marginBottom: 0, width: 150 }}
                      >
                        <Input disabled={true} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'hostname']}
                        style={{ marginBottom: 0, width: 140 }}
                        rules={[
                          { required: true, message: 'Please enter' },
                          {
                            validator: async (_, value) => {
                              const model = form.getFieldValue('claim_device_list')[index].model;
                              if (!value) return Promise.resolve();
                              const [validateHostname, validateErrorContent] = validateHostnameFunc(
                                value,
                                selectFunc,
                              );
                              if (!validateHostname) {
                                return Promise.reject(new Error(`${validateErrorContent}`));
                              }
                              if (model.startsWith('MX') && !modelValidate(value))
                                return Promise.reject(
                                  new Error('Please check hostname. This should be zr.'),
                                );
                              if (
                                selectFunc === 'add_access_switch' &&
                                hostnameInInventory.includes(value)
                              )
                                return Promise.reject(new Error(`Hostname(s) taken: ${value}`));
                            },
                          },
                        ]}
                      >
                        <Input />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ marginRight: 10, marginTop: 10 }}>
                Submit
              </Button>
              <Button onClick={() => cancelRequest()}>Cancel</Button>
            </Form.Item>
          </div>
        )}
      </Form>
    </Spin>
  );
};

export default ZTOPortProvisioningQuery;
