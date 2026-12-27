import Authorized from '@/components/Authorized';
import { Perm } from '@/utils/const';
import { showError } from '@/utils/errorHandle';
import ProForm, {
  DrawerForm,
  ProFormDependency,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form';
import type { FormInstance } from 'antd';
import { Button, Popconfirm } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { fieldValueEnum } from '../const';
import type { LocationItem } from '../data';
import { PageType } from '../data';
import { getTagEnum } from '../service';

type DetailDrawerProps = {
  visible: boolean;
  handleVisible: any;
  currentRow: LocationItem | undefined;
  onCreate: (data: any) => Promise<any>;
  onUpdate: (data: any) => Promise<any>;
  onDelete: () => Promise<any>;
};

const diffChange = (formData: LocationItem, currentRow: LocationItem): Partial<LocationItem> => {
  const changedData: Partial<LocationItem> = {};
  Object.entries(formData).forEach(([key, value]) => {
    if (currentRow[key] !== value) {
      changedData[key] = value;
    }
  });
  return changedData;
};

const DetailDrawer: React.FC<DetailDrawerProps> = ({
  visible,
  handleVisible,
  currentRow,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const formRef = useRef<FormInstance>();
  const [editable, setEditable] = useState<boolean>(false);
  const currentPage: PageType = 'location';

  // can edit when `currentRow` is undefined or `editable` is true
  const disabled = !(currentRow === undefined || editable);

  useEffect(() => {
    if (currentRow) {
      formRef.current?.setFieldsValue(currentRow);
    } else {
      formRef.current?.resetFields();
    }
  }, [currentRow]);

  return (
    <DrawerForm<LocationItem>
      title="Location"
      formRef={formRef}
      visible={visible}
      width="50%"
      drawerProps={{
        onClose: () => {
          handleVisible(false);
          setEditable(false);
          if (currentRow) {
            formRef.current?.setFieldsValue(currentRow);
          } else {
            formRef.current?.resetFields();
          }
        },
      }}
      submitter={{
        searchConfig: { resetText: 'Cancel', submitText: 'Submit' },
        render: (props, doms) => {
          const [cancelButton, submitButton] = doms;
          const editButton = (
            <Authorized key="edit" authority={Perm.UPDATE_LOCATION}>
              <Button type="primary" onClick={() => setEditable(true)}>
                Edit
              </Button>
            </Authorized>
          );
          const deleteButton = (
            <Authorized key="delete" authority={Perm.DELETE_LOCATION}>
              <Popconfirm
                title="Are you sure?"
                onConfirm={async () => {
                  try {
                    await onDelete();
                    handleVisible(false);
                  } catch (e) {
                    showError(e);
                    throw e;
                  }
                }}
              >
                <Button danger type="primary">
                  Delete
                </Button>
              </Popconfirm>
            </Authorized>
          );
          if (currentRow) {
            // when edit
            return [editable ? submitButton : editButton, cancelButton, deleteButton];
          }
          // when create
          return [submitButton, cancelButton];
        },
      }}
      onFinish={async (formData) => {
        if (currentRow) {
          const data = diffChange(formData, currentRow);
          if (Object.keys(data).length > 0) {
            try {
              await onUpdate(data);
            } catch (e) {
              showError(e, { formRef });
              return;
            }
            setEditable(false);
          }
        } else {
          try {
            await onCreate(formData);
          } catch (e) {
            showError(e, { formRef });
            return;
          }
          handleVisible(false);
        }
      }}
    >
      <ProFormDependency name={['address', 'latitude', 'longitude']}>
        {({ address, latitude, longitude }) => {
          if (!latitude || !longitude) return null;
          const src = address
            ? `https://www.google.com/maps/embed/v1/place?key=AIzaSyAwyQlM3SITvK9ZKZCDQyXxv5_uXam1i34&q=${encodeURI(
                address,
              )}&zoom=13&center=${latitude},${longitude}&maptype=roadmap`
            : `https://www.google.com/maps/embed/v1/view?key=AIzaSyAwyQlM3SITvK9ZKZCDQyXxv5_uXam1i34&center=${latitude},${longitude}&zoom=13&maptype=roadmap`;
          return (
            <iframe
              slot="first"
              title="showMap"
              height="450"
              frameBorder="0"
              style={{ border: 0, width: '100%' }}
              src={src}
            />
          );
        }}
      </ProFormDependency>
      <ProForm.Group>
        <ProFormSelect
          name="region"
          label="Region"
          width="sm"
          disabled={disabled}
          valueEnum={fieldValueEnum.region}
          rules={[{ required: true }]}
        />
        <ProFormText
          name="city"
          label="City"
          width="sm"
          disabled={disabled}
          rules={[{ required: true, max: 64 }]}
        />
        <ProFormText
          name="network_code"
          label="Network Code"
          width="sm"
          // can be edit only when `currentRow` is undefined
          disabled={currentRow !== undefined}
          rules={[{ required: true, max: 32 }]}
        />
        <ProFormDigit
          name="longitude"
          label="longitude"
          width="sm"
          disabled={disabled}
          rules={[{ type: 'number', required: true, max: 180, min: -180 }]}
          min={-180}
          max={180}
        />
        <ProFormDigit
          name="latitude"
          label="Latitude"
          width="sm"
          disabled={disabled}
          rules={[{ type: 'number', required: true, max: 90, min: -90 }]}
          min={-90}
          max={90}
        />
        <ProFormText
          name="wpr_code"
          label="WPR Code"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormText
          name="site_location_code"
          label="Site Location Code"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormSelect
          name="dc_env"
          label="Datacenter environment"
          width="sm"
          disabled={disabled}
          valueEnum={{
            yes: 'Yes',
            no: 'No',
          }}
        />
        <ProFormText
          name="address"
          label="Address"
          width="sm"
          disabled={disabled}
          rules={[{ max: 128 }]}
        />
        <ProFormText
          name="work_hours"
          label="Work Hours"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormText
          name="contact_name"
          label="L2 Contact name"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormText
          name="contact_email"
          label="L2 Contact email"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormText
          name="contact_group"
          label="DL Contact"
          width="sm"
          disabled={disabled}
          rules={[{ max: 32 }]}
        />
        <ProFormSelect
          name="tag_ids"
          mode="multiple"
          label="Tags"
          width="sm"
          disabled={disabled}
          request={async ({ keyWords }) => await getTagEnum(keyWords, currentPage)}
          initialValue={currentRow?.tags?.map((item) => item.name)}
        />
        <ProFormText name="annotation" label="Annotation" disabled={disabled} width="sm" />
      </ProForm.Group>
    </DrawerForm>
  );
};

export default DetailDrawer;
