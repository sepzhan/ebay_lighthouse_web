import type {
  CertRenewHostRoleEnum,
  CertRenewHostStatusEnum,
  FlowStatusEnum,
  WorkNodesDetailEnum,
} from './const';

export interface CertRenewHost {
  id: number;
  status: CertRenewHostStatusEnum;
  created_at: Date;
  last_updated: Date;
  hostname: string;
  role: CertRenewHostRoleEnum;
  reserved_field: any;
  cert_renew_record: number;
  workflow: number;
}

export interface ErrorContext {
  next: string;
  start_at: Date;
  end_at: Date;
  inputs: any;
  outputs: any;
  status: WorkNodesDetailEnum;
  node_name: string;
  error_info: string;
  node_index: number;
  description: string;
  current_retry_count: number;
}

export interface FlowFlowProgressDetail {
  stage_name: string;
  work_nodes_detail: FlowWorkNodesDetail[];
}

export interface FlowWorkNodesDetail {
  next: string;
  start_at: Date;
  end_at: Date;
  inputs: any;
  outputs: any;
  status: WorkNodesDetailEnum;
  node_name: string;
  error_info: string;
  error_contexts: ErrorContext[];
  node_index: number;
  description: string;
  current_retry_count: number;
}

export interface Flow {
  id: number;
  flow_progress_detail: FlowFlowProgressDetail[];
  created_at: Date;
  last_updated: Date;
  status: FlowStatusEnum;
  detail?: string;
}

export interface FlowRetry {
  id: number;
  node_Index: number;
}

export interface RecordItem {
  id: number;
  cert_renew_hosts: CertRenewHost[];
  created_at: Date;
  last_updated: Date;
  old_serial_number: string;
  new_serial_number: string;
  cert_content: string;
  old_cert_name: string;
  new_cert_name: string;
  old_expired_time: Date;
  new_expired_time: Date;
  latest_host_cert_imported_at: Date;
  reserved_field: any;
}

export interface Report {
  received_requests: number;
  completed_requests: number;
  avg_time: number;
}

export interface WorkflowDashboardRecordItem {
  id: number;
  created_at: Date;
  event_type: string;
  event: number;
  status:
    | 'ready'
    | 'running'
    | 'good_end'
    | 'bad_end'
    | 'canceled_end'
    | 'not_match'
    | 'timeout'
    | 'error_terminated'
    | 'error_paused';
}
