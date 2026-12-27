import type { PageType } from '@/pages/toolbox/data';
import { Modal, Skeleton } from 'antd';
import React, { useEffect, useState } from 'react';
import { getFlowEventDetail } from '../service';

declare type ConfirmRequestProps = {
  visible: boolean;
  handleVisible: (visible: boolean) => void;
  eventID: number | null;
};

const EventDetailModal: React.FC<ConfirmRequestProps> = ({ visible, handleVisible, eventID }) => {
  const [eventDetail, setEventDetail] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const currentPage: PageType = 'workflow_dashboard';

  useEffect(() => {
    if (!visible) {
      setEventDetail({});
    }
    if (eventID && visible) {
      setLoading(true);
      getFlowEventDetail(eventID, currentPage).then((res) => {
        setEventDetail(res);
        setLoading(false);
      });
    }
  }, [eventID, visible]);
  const boldFont = (data: string) => <span style={{ fontWeight: 'bold' }}>{data}: </span>;
  const circuitMaintenanceDetails = [
    'device_type_a',
    'device_type_pair',
    'device_name_a',
    'interface_name_a',
    'device_type_z',
    'device_name_z',
    'interface_name_z',
  ];

  const mappingString = (item: string) => {
    if (item === 'mac_address') {
      return (
        <div>
          {boldFont(item)}
          {eventDetail.validated_data[`${item}`].join(',')}
        </div>
      );
    } else if (item === 'provisioning_info_list') {
      return (
        <div>
          <div style={{ fontWeight: 'bold' }}>{item}:</div>
          {eventDetail.validated_data.provisioning_info_list.map((portDetail: any) => {
            return (
              <div key={portDetail.interface_name}>
                {`${portDetail.device_name}, ${portDetail.interface_name}, ${portDetail.description}, ${portDetail.mode}, ${portDetail.vlan_id}, ${portDetail.admin_status}, ${portDetail.voice_vlan}, ${portDetail.dot1x} `}
              </div>
            );
          })}
        </div>
      );
    } else if (item === 'share_link') {
      return (
        <div>
          {boldFont(item)}
          {
            <a href={eventDetail.validated_data[`${item}`]} target="_blank" rel="noreferrer">
              go to the page
            </a>
          }
        </div>
      );
    } else if (item === 'claim_device_list') {
      return (
        <div>
          <div style={{ fontWeight: 'bold' }}>{item}:</div>
          {eventDetail.validated_data.claim_device_list.map((detail: any) => {
            return (
              <div key={detail.network_name}>
                {`${detail.order_number}, ${detail.model}, ${detail.mac_address}, ${detail.serial_number}, ${detail.hostname}`}
              </div>
            );
          })}
        </div>
      );
    } else if (item === 'zr01_wan1_config' || item === 'zr02_wan1_config') {
      const detail = eventDetail.validated_data[`${item}`];
      return (
        <div>
          <div style={{ fontWeight: 'bold' }}>
            {item === 'zr01_wan1_config' ? '>>>WAN1 on ZR01<<<' : '>>>WAN1 on ZR02<<<'}
          </div>
          <div key={detail.vlan_id}>
            {`${detail.vlan_id}, ${detail.mx_static_ip}, ${detail.subnet_mask}, ${detail.gateway_ip}, ${detail.primary_dns}, ${detail.secondary_dns}`}
          </div>
        </div>
      );
    } else if (item === 'request_datetime') {
      return '';
    } else if (item === 'pair_device_info') {
      return (
        <div>
          {boldFont(item)}
          {circuitMaintenanceDetails.map((c) => (
            <div key={c}>
              {boldFont(c)}
              {eventDetail.validated_data[`${item}`][`${c}`]}
            </div>
          ))}
        </div>
      );
    } else {
      return (
        <div>
          {boldFont(item)}
          {eventDetail.validated_data[`${item}`]}
        </div>
      );
    }
  };
  return (
    <Modal
      title="Event Details"
      visible={visible}
      onCancel={() => handleVisible(false)}
      destroyOnClose={true}
      cancelButtonProps={{ style: { display: 'none' } }}
      footer={null}
      width={800}
    >
      <Skeleton loading={loading}>
        {eventDetail.validated_data
          ? Object.keys(eventDetail.validated_data).map((item) => {
              return mappingString(item);
            })
          : ''}
      </Skeleton>
    </Modal>
  );
};

export default EventDetailModal;
