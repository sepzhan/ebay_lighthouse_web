import { Checkbox, Form, Input, Space } from 'antd';
import React, { useState } from 'react';
import { isValidIPv4Address, isValidIPv6Address } from '../utils';

declare type ConfigureWanProps = {
  configureData: {
    name: string;
    title: string;
  }[];
  required: boolean;
};

const ConfigureQueryItems: React.FC<ConfigureWanProps> = ({ configureData, required }) => {
  const [dhcp, setDhcp] = useState<boolean[]>([false, false]);

  return (
    <>
      {configureData.map((item, index) => (
        <div key={item.name}>
          <Form.List name={item.name}>
            {(fields) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <>
                    <Form.Item
                      {...restField}
                      name={[name, 'dhcp_enabled']}
                      style={{
                        marginBottom: 0,
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                      label={
                        <span style={{ fontWeight: 'bold', marginRight: '8px' }}>{item.title}</span>
                      }
                      valuePropName="checked"
                    >
                      <Checkbox
                        onChange={(value) => {
                          if (item.name === 'zr01_wan1_config')
                            setDhcp([value.target.checked, dhcp[1]]);
                          if (item.name === 'zr02_wan1_config')
                            setDhcp([dhcp[0], value.target.checked]);
                        }}
                      >
                        DHCP Enabled
                      </Checkbox>
                    </Form.Item>
                    <Space
                      key={key}
                      style={{ display: 'flex', flexWrap: 'wrap', marginBottom: 20 }}
                      align="baseline"
                    >
                      <Form.Item
                        {...restField}
                        name={[name, 'vlan_id']}
                        style={{ marginBottom: 0, width: 140 }}
                        label="VLAN ID"
                        rules={[
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (value < 1 || value > 4094) {
                                return Promise.reject(new Error('From 1 to 4094'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                      >
                        <Input type="number" min={1} max={4094} disabled={dhcp[index]} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'mx_static_ip']}
                        rules={[
                          { required: required && !dhcp[index] },
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (!isValidIPv4Address(value)) {
                                return Promise.reject(new Error('IPv4 address only'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        style={{ marginBottom: 0 }}
                        label="MX Static IP"
                      >
                        <Input disabled={dhcp[index]} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'subnet_mask']}
                        rules={[
                          { required: required && !dhcp[index] },
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (!isValidIPv4Address(value) && !isValidIPv6Address(value)) {
                                return Promise.reject(new Error('IP address only'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        style={{ marginBottom: 0 }}
                        label="Subnet Mask"
                      >
                        <Input disabled={dhcp[index]} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'gateway_ip']}
                        rules={[
                          { required: required && !dhcp[index] },
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (!isValidIPv4Address(value)) {
                                return Promise.reject(new Error('IPv4 address only'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        style={{ marginBottom: 0 }}
                        label="Gateway IP"
                      >
                        <Input disabled={dhcp[index]} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'primary_dns']}
                        rules={[
                          { required: required && !dhcp[index] },
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (!isValidIPv4Address(value)) {
                                return Promise.reject(new Error('IPv4 address only'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        style={{ marginBottom: 0 }}
                        label="Primary DNS"
                      >
                        <Input disabled={dhcp[index]} />
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'secondary_dns']}
                        rules={[
                          { required: required && !dhcp[index] },
                          {
                            validator: async (_, value) => {
                              if (!value) return Promise.resolve();
                              if (!isValidIPv4Address(value)) {
                                return Promise.reject(new Error('IPv4 address only'));
                              } else {
                                return Promise.resolve();
                              }
                            },
                          },
                        ]}
                        style={{ marginBottom: 0 }}
                        label="Secondary DNS"
                      >
                        <Input disabled={dhcp[index]} />
                      </Form.Item>
                    </Space>
                  </>
                ))}
              </>
            )}
          </Form.List>
        </div>
      ))}
    </>
  );
};

export default ConfigureQueryItems;
