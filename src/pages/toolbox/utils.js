export const deepClone = (data) => JSON.parse(JSON.stringify(data));

export const messageFromDescriptionChange = (data) => {
  let messageContent = '';
  const switchMessage = 'Device name must include “-ca”, “-da”, “-ma“.';
  const dot1xMessage = 'Device name must include “-ca”.';
  const rightTypeMessage = 'Device type must be Cisco IOS Switch or Cisco Catalyst Switch.';
  const portMessage =
    'Port name mustn\'t include number bigger than 48 OR Port name must start with "GigabitEthernet"';
  const switchNameLimits = /-(ca|da|ma)/.test(data.device_name.name);
  const dot1xNameLimits = /-(ca)/.test(data.device_name.name);
  if (data.dot1x !== undefined && !dot1xNameLimits) messageContent += dot1xMessage;
  if (data.dot1x === undefined && !switchNameLimits) messageContent += switchMessage;
  const portStartWithGi = data.interface_name.name.startsWith('GigabitEthernet');
  let portOver48 = false;
  const numberPattern = /\d+/g;
  const numbersArray = data.interface_name.name.match(numberPattern);
  for (let number of numbersArray) {
    if (parseInt(number, 10) > 48) {
      portOver48 = true;
      break;
    }
  }

  const deviceType = data.device_name.options.filter(
    (name) => name.value === data.device_name.name,
  )[0].device_type;
  if (
    (data.voice_vlan || data.dot1x !== undefined) &&
    deviceType !== 'Cisco IOS Switch' &&
    deviceType !== 'Cisco Catalyst Switch'
  ) {
    messageContent += rightTypeMessage;
  }
  if (!portStartWithGi && portOver48) {
    messageContent += portMessage;
  }
  return messageContent;
};

export const getWorkFlowStatusEnum = (data) => {
  let result = deepClone(data);
  if (data.includes('pending')) {
    result = data.filter((item) => item !== 'pending');
    result.push('waiting_for_approve');
  }
  if (data.includes('good_end') && !data.includes('bad_end')) {
    result.push('bad_end');
  }
  if (data.includes('error_paused') && !data.includes('error_terminated')) {
    result.push('error_terminated');
  }
  return result.join(',');
};

export const updateValidateData = (data) => {
  const result = deepClone(data);
  result.forEach((item) => {
    const oneConfigMust =
      item.description !== '' ||
      item.remove_description ||
      (item.vlan_id !== null && item.vlan_id !== '') ||
      item.trunk ||
      item.admin_status !== undefined ||
      item.voice_vlan ||
      item.dot1x !== undefined;
    const onlyDescriptionChange =
      (item.description !== '' || item.remove_description) &&
      (item.vlan_id === null || item.vlan_id === '') &&
      !item.trunk &&
      item.admin_status === undefined &&
      !item.voice_vlan &&
      item.dot1x === undefined;
    if (!oneConfigMust) {
      item.validateMessage =
        'You must at least fill in 1 config item.(Description, Remove Description, VLAN, Trunk, Admin Status, Remove Voice VLAN)';
    } else if (!onlyDescriptionChange) {
      item.validateMessage = messageFromDescriptionChange(item);
    } else {
      item.validateMessage = '';
    }
  });
  return result;
};

export const sumRepeatPort = (data) => {
  const occurrences = {};
  for (const item of data) {
    const key = `${item.device_name.name}-${item.interface_name.name}`;
    if (occurrences[key]) {
      return true;
    }
    occurrences[key] = true;
  }
  return false;
};

export const updateRequestDetail = (data, user) => {
  return {
    workflow: data.workflow,
    isSameUser: user.Corpid === data.requester,
    approve_status: data.approve_status,
    business_justification: data.business_justification,
    port_configurations: data.port_configurations,
    node_index: data.current_node_index,
    flow_status: data.flow_status,
  };
};

export const isValidIPv4Address = (ip) => {
  // IPv4
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Pattern.test(ip)) {
    return false;
  }
  // ensure number is 0 t0 255
  const parts = ip.split('.');
  for (let part of parts) {
    const num = parseInt(part, 10);
    if (num < 0 || num > 255) {
      return false;
    }
  }
  return true;
};

export const isValidIPv6Address = (ip) => {
  // IPv6 & Compressed form
  const ipv6Pattern = new RegExp(
    '^(' +
      '([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|' + // 1:2:3:4:5:6:7:8
      '([0-9a-fA-F]{1,4}:){1,7}:|' + // 1::                              1:2:3:4:5:6:7::
      '([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|' + // 1::8             1:2:3:4:5:6::8
      '([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|' + // 1::7:8           1:2:3:4:5::7:8
      '([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|' + // 1::6:7:8         1:2:3:4::6:7:8
      '([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|' + // 1::5:6:7:8       1:2:3::5:6:7:8
      '([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|' + // 1::4:5:6:7:8     1:2::4:5:6:7:8
      '[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|' + // 1::3:4:5:6:7:8   1::3:4:5:6:7:8
      ':((:[0-9a-fA-F]{1,4}){1,7}|:)|' + // ::2:3:4:5:6:7:8  ::8              ::
      'fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|' + // fe80::7:8%eth0   fe80::7:8%1
      '::(ffff(:0{1,4}){0,1}:){0,1}' + // ::255.255.255.255   ::ffff:192.168.1.1
      '((25[0-5]|(2[0-4][0-9]|1{0,1}[0-9]{1,2}|[0-9]{1,2})).){3,3}' +
      '(25[0-5]|(2[0-4][0-9]|1{0,1}[0-9]{1,2}|[0-9]{1,2}))|' + // a.b.c.d
      '([0-9a-fA-F]{1,4}:){1,4}:' +
      '((25[0-5]|(2[0-4][0-9]|1{0,1}[0-9]{1,2}|[0-9]{1,2})).){3,3}' +
      '(25[0-5]|(2[0-4][0-9]|1{0,1}[0-9]{1,2}|[0-9]{1,2})))$',
  );
  return ipv6Pattern.test(ip);
};

export const validateHostnameFunc = (data, selectFunc) => {
  const createNetworkPattern = /^[a-zA-Z][a-zA-Z0-9]+-\d+-\d+-([zZ][aA]|[zZ][cC]|[zZ][rR])\d+$/;
  const createNetworkErrorContent = 'Please enter with xxxxx-number-number-za/zc/zr&number';
  const addAccessSwitchPattern = /^[a-zA-Z][a-zA-Z0-9]+-\d+-\d+-[zZ][aA]\d+$/;
  const addAccessSwitchErrorContent = 'Please enter with xxxxx-number-number-za&number';
  if (selectFunc === 'create_network') {
    return [createNetworkPattern.test(data), createNetworkErrorContent];
  } else if (selectFunc === 'add_access_switch') {
    return [addAccessSwitchPattern.test(data), addAccessSwitchErrorContent];
  } else {
    return [false, ''];
  }
};

export const modelValidate = (value) => {
  const pattern = /^[a-zA-Z][a-zA-Z0-9]+-\d+-\d+-zr\d+$/;
  return pattern.test(value);
};

export const checkHostnames = (hostnames) => {
  const required = ['zc01', 'zc02', 'zr01', 'zr02'];
  return required.filter((pattern) => !hostnames.some((hostname) => hostname.includes(pattern)));
};
export const checkDuplicatedHostname = (hostnames) => {
  return new Set(hostnames).size !== hostnames.length;
};

export const handleResWithoutId = (data) => {
  return data.map((d) => ({
    order_number: d.orderNumber,
    model: d.model,
    mac_address: d.mac,
    serial_number: d.serial,
    hostname: '',
  }));
};

export const filterData = (res, claimDevice) => {
  const orderNumbers = res.map((r) => r.orderNumber);
  const claimOrders = claimDevice.filter((c) => !c.includes('-'));
  const claimSerials = claimDevice.filter((c) => c.includes('-'));
  const serialNumbers = [...new Set(res.map((r) => r.serial))];
  const ordersNeedClaimed = claimOrders.filter((item) => !orderNumbers.includes(item));
  const serialsNeedClaimed = claimSerials.filter((item) => !serialNumbers.includes(item));
  return {
    claimOrders,
    claimSerials,
    ordersNeedClaimed,
    serialsNeedClaimed,
  };
};

export const judgeNull = (data) => {
  return data ? data : '';
};

export const handleDhcpEnabledData = (data) => {
  const result = deepClone(data);
  if (data.dhcp_enabled) {
    result.mx_static_ip = '';
    result.subnet_mask = '';
    result.gateway_ip = '';
    result.primary_dns = '';
    result.secondary_dns = '';
  }
  return result;
};

export const enumTypeFunc = (array) =>
  array.reduce((acc, { name, id }) => ({ ...acc, [name]: { text: name, id: id } }), {});

import ipaddr from 'ipaddr.js';

export const validateIPFunc = (ip, gateway, mask) => {
  let message = '';
  if (!ip || !gateway || !mask) return message;
  const ipAddress = ipaddr.parse(ip);
  const gatewayAddress = ipaddr.parse(gateway);
  if (ip === gateway) {
    message = 'IP and Gateway cannot be the same.';
  }
  const subnet = ipaddr.IPv4.parse(mask).prefixLengthFromSubnetMask();
  const ipSubnet = `${ip}/${subnet}`;
  const broadcastAddr = ipaddr.IPv4.broadcastAddressFromCIDR(ipSubnet);
  const networkAddr = ipaddr.IPv4.networkAddressFromCIDR(ipSubnet);
  const gateWaySubnet = `${gateway}/${subnet}`;
  const broadcastGateWay = ipaddr.IPv4.broadcastAddressFromCIDR(gateWaySubnet);
  const networkGateWay = ipaddr.IPv4.networkAddressFromCIDR(gateWaySubnet);
  if (broadcastAddr.toString() !== broadcastGateWay.toString()) {
    message = 'IP and Gateway are not in the same subnet.';
  }
  if (
    ipAddress.toString() === broadcastAddr.toString() ||
    ipAddress.toString() === networkAddr.toString()
  ) {
    message = 'IP address cannot be the network or broadcast address.';
  }
  if (
    gatewayAddress.toString() === broadcastGateWay.toString() ||
    gatewayAddress.toString() === networkGateWay.toString()
  ) {
    message = 'Gateway IP cannot be the network or broadcast address.';
  }
  return message;
};
