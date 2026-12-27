import React, { useState, useCallback } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
// import LBCertRenewalDashboard from './LBCertRenewalDashboard';
import LBCertRenewalTable from './LBCertRenewalTable';
import LBCertRenewalDetailModal from './LBCertRenewalDetailModal';
import type { PageType } from '@/pages/toolbox/data';

const LBCertRenewalPage: React.FC = () => {
  const [detailModalVisible, handleDetailModalVisible] = useState<boolean>(false);
  const [currentWorkflow, setCurrentWorkflow] = useState<number | null>(null);
  const onModalCancel = useCallback(() => handleDetailModalVisible(false), []);
  const currentPage: PageType = 'cert_renew';
  return (
    <PageContainer>
      {/*temporarily hidden*/}
      {/*<LBCertRenewalDashboard />*/}
      <LBCertRenewalTable
        handleDetailModalVisible={handleDetailModalVisible}
        setCurrentWorkflow={setCurrentWorkflow}
      />
      <LBCertRenewalDetailModal
        visible={detailModalVisible}
        workflowID={currentWorkflow}
        onCancel={onModalCancel}
        currentPage={currentPage}
      />
    </PageContainer>
  );
};

export default LBCertRenewalPage;
