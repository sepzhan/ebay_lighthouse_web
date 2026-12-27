import type { FormInstance } from 'antd';
import { notification } from 'antd';
import type { MutableRefObject } from 'react';
import type { Http400 } from './request';

export interface showErrorType {
  (
    e: Http400,
    options?: {
      formRef?: MutableRefObject<FormInstance | undefined>;
      fieldMapping?: Record<string, string>;
    },
  ): void;
}

export const showError: showErrorType = (e, options) => {
  if (e.name !== 'Http400') {
    throw e;
  }
  const { error, detail } = e.info;
  if (!error) {
    return;
  }
  if (error === 'invaild_fields') {
    const { fieldMapping, formRef } = options || {};
    const fieldDatas = Object.entries(detail).map(([key, value]) => {
      if (fieldMapping && fieldMapping[key]) {
        key = fieldMapping[key];
      }
      return { name: key, errors: value };
    });
    // @ts-ignore
    formRef?.current?.setFields(fieldDatas);
    return;
  }
  if (error === 'valid_together_error') {
    const { fieldMapping, formRef } = options || {};
    const fieldDatas = detail.fields.map((key) => {
      if (fieldMapping && fieldMapping[key]) {
        key = fieldMapping[key];
      }
      return { name: key, errors: detail.message };
    });
    // @ts-ignore
    formRef?.current?.setFields(fieldDatas);
    return;
  }
  if (error === 'unable_to_delete') {
    notification.error({
      message: `Unable To Delete`,
      description: detail.message[0],
    });
  }
  if (error === 'Duplicate_mac') {
    notification.error({
      message: `MAC address is already running in workflow`,
      description: detail,
    });
  }
};
