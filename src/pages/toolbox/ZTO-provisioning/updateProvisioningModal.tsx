import { handleDhcpEnabledData, validateIPFunc } from '@/pages/toolbox/utils';
import { UserSelector } from '@/utils/selectors';
import { useSelector } from '@@/exports';
import { ModalForm } from '@ant-design/pro-form';
import { FormInstance, message } from 'antd';
import React, { useEffect, useRef } from 'react';
import { configureData, configureWanInitialValues } from '../const';
import type { CancelOrApproveRequestType } from '../data';
import { approvePortProvisioningWorkflow, correctWan } from '../service';
import ConfigureQueryItems from './configureQueryItems';

declare type UpdateProvisioningProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  setUpdatedWan: (visible: boolean) => void;
  workflow: number | null;
  nodeIndex: number | null;
};

const UpdateProvisioningModal: React.FC<UpdateProvisioningProps> = ({
  visible,
  handleVisible,
  workflow,
  nodeIndex,
  setUpdatedWan,
}) => {
  const user = useSelector(UserSelector);
  const formRef = useRef<FormInstance>();
  useEffect(() => {
    if (!visible) formRef.current?.resetFields();
  }, [visible]);

  return (
    <ModalForm
      visible={visible}
      onVisibleChange={handleVisible}
      formRef={formRef}
      initialValues={configureWanInitialValues}
      modalProps={{
        style: { marginLeft: '1250px' },
        width: 600,
        zIndex: 10000,
      }}
      submitter={{
        searchConfig: {
          submitText: 'Submit',
        },
      }}
      onFinish={async () => {
        const zr01_wan1_config = handleDhcpEnabledData(
          formRef.current?.getFieldValue('zr01_wan1_config')[0],
        );
        const zr02_wan1_config = handleDhcpEnabledData(
          formRef.current?.getFieldValue('zr02_wan1_config')[0],
        );
        const validateZr01IPMessage = validateIPFunc(
          zr01_wan1_config.mx_static_ip,
          zr01_wan1_config.gateway_ip,
          zr01_wan1_config.subnet_mask,
        );
        const validateZr02IPMessage = validateIPFunc(
          zr02_wan1_config.mx_static_ip,
          zr02_wan1_config.gateway_ip,
          zr02_wan1_config.subnet_mask,
        );
        if (validateZr01IPMessage !== '') {
          return message.error(`ZR01:${validateZr01IPMessage}`);
        }
        if (validateZr02IPMessage !== '') {
          return message.error(`ZR02:${validateZr02IPMessage}`);
        }
        const operator = user.Corpid;
        try {
          await correctWan({
            node_index: nodeIndex,
            workflow,
            zr01_wan1_config,
            zr02_wan1_config,
            operator,
          });
          const approveParams: CancelOrApproveRequestType = {
            workflow,
            operation: 'approve',
            operator,
            node_index: nodeIndex,
          };
          await approvePortProvisioningWorkflow(approveParams, 'ZTO_provisioning', 'Update');
          handleVisible(false);
          setUpdatedWan(true);
          formRef.current?.resetFields();
        } catch (e) {}
      }}
    >
      <ConfigureQueryItems configureData={configureData} required={true} />
    </ModalForm>
  );
};

export default UpdateProvisioningModal;
