import Authorized from '@/components/Authorized';
import { Perm } from '@/utils/const';
import type { FormInstance } from 'antd';
import { Button, Modal, Popconfirm } from 'antd';
import type { MutableRefObject } from 'react';
import React, { useEffect, useMemo } from 'react';
import type { ZTOMaintenanceRequestType } from '../data';
import { cancelZTOMaintenance, updateZTOMaintenance } from '../service';

import ZTOMaintenanceFrom from '@/pages/toolbox/ZTO-maintenance/ztoMaintenanceForm';
import type { ActionType } from '@ant-design/pro-table';

declare type UpdateProvisioningProps = {
  networkNameOptions: Record<string, any>;
  maintenanceActionRef: MutableRefObject<ActionType | undefined>;
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  updateFormItems: ZTOMaintenanceRequestType;
  setNetworkNameOptions: (networkNameOptions: Record<string, any>) => void;
  merakiUrl: string;
  form: FormInstance;
};

const UpdateZTOMaintenanceModal: React.FC<UpdateProvisioningProps> = ({
  networkNameOptions,
  maintenanceActionRef,
  visible,
  handleVisible,
  updateFormItems,
  setNetworkNameOptions,
  merakiUrl,
  form,
}) => {
  // const form = useRef<FormInstance>();
  useEffect(() => {
    form.setFieldsValue(updateFormItems);
  }, [updateFormItems]);
  const updateButton = useMemo(
    () => (
      <Authorized authority={[Perm.UPDATE_ZTO_MAINTENANCE_WORKFLOW]}>
        <Popconfirm
          title="Do you want to update?"
          onConfirm={async () => {
            const fields = [
              'id',
              'network_name',
              'region',
              'plan_start_at',
              'plan_end_at',
              'device_type',
              'device_name',
              'business_justification',
            ];
            const obj = fields.reduce(
              (acc, field) => ({
                ...acc,
                [field]: form.getFieldValue(`${field}`),
              }),
              {},
            );
            await updateZTOMaintenance(obj);
            handleVisible(false);
            maintenanceActionRef.current?.reload();
          }}
        >
          <Button type="primary">Update</Button>
        </Popconfirm>
      </Authorized>
    ),
    [],
  );
  const cancelButton = (
    <Authorized authority={[Perm.UPDATE_ZTO_MAINTENANCE_WORKFLOW]}>
      <Popconfirm
        title="Close Maintenance window now?"
        onConfirm={async () => {
          const data = {
            id: updateFormItems.id,
            plan_end_at: new Date(),
            is_canceled: true,
          };
          await cancelZTOMaintenance(data);
          handleVisible(false);
          maintenanceActionRef.current?.reload();
        }}
      >
        <Button type="primary">Cancel Maintain</Button>
      </Popconfirm>
    </Authorized>
  );

  return (
    <Modal
      visible={visible}
      footer={[updateButton, cancelButton]}
      onCancel={() => {
        handleVisible(false);
        form.resetFields();
      }}
    >
      <ZTOMaintenanceFrom
        networkNameOptions={networkNameOptions}
        setNetworkNameOptions={setNetworkNameOptions}
        maintenanceActionRef={maintenanceActionRef}
        merakiUrl={merakiUrl}
        showSubmitter={false}
        layout="horizontal"
        form={form}
      />
    </Modal>
  );
};

export default UpdateZTOMaintenanceModal;
