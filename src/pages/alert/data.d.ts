interface EventCommonFields {
  hostname: string;
  brief: string;
  message: string;
  severity: 'critical' | 'warning' | 'minor' | 'harmless';
  first_alert_time: Date | string;
  last_alert_time: Date | string;
  recovered: 'no' | 'yes' | 'nfl' | 'flapping';
  operation_status:
    | 'received'
    | 'self-healing'
    | 'unack'
    | 'acked'
    | 'troubleshooting'
    | 'RCD'
    | 'resolved'
    | 'closed';
  last_operator: string | null;
  incident_ticket_no: string;
  incident_ticket_t_id: string;
  related_interfaces: string;
  extendeventinfo__related_interfaces: string;
  note: string;
  extra: string;
  ack_time_cost: number;
  respond_time_cost: number;
  troubleshooting_time_cost: number;
  rcd_time_cost: number;
  self_healing_time_cost: number;
}

export declare type EventListItem = {
  id: number;
  network_code: string;
  device_status: 'prod' | 'pre_prod' | 'maintain';
  console: 'netops' | 'netsec_console' | 'vpn_console';
  alert_source: string;
  alerts: Alert[];
  alert_count: number;
  note_count: number;
  latest_note: string;
  flow_result_status: 'no_result' | 'error' | 'timeout' | 'cancelled' | 'done';
  operation_history: OperationHistory[];
  is_root_cause: boolean;
  self_healing_time_cost: number;
} & EventCommonFields;

export declare type EventCSVItem = {
  act_time: string;
  troubleshooting_time: string;
  rcd_time: string;
  resolve_time: string;
} & EventListItem;

export declare type NoteActionType = 'new' | 'edit' | 'resolved' | 'RCD';

export declare type SuppressionItem = {
  id: number;
  brief: string;
  creator: string;
  expire_datetime: string;
  host_name: string;
  message: string;
};
export declare type NoteItem = {
  id?: number | undefined;
  content: string;
  user?: string;
  create_at?: string;
  is_root_cause: boolean;
  event?: number | undefined;
  sorter?: boolean;
  root_cause_type?: 'Incident' | 'Forgot to set maintain' | null;
  cr_number: string | null;
  cr_coordinator: string | null;
};
export declare type TakeNoteType = {
  id: number[];
  content: string;
  is_root_cause: boolean;
  root_cause_type: string;
  cr_number: string | null;
  cr_coordinator: string | null;
};
export interface Alert {
  time: Date | string;
  message: string;
}

export interface OperationHistory {
  operation: string;
  time: Date;
  user: string;
}

export interface UnreadEvents {
  events: number[];
}

export declare type RunningFlowListItem = {
  id: number;
  event_id: number;
  event_detail: {
    event_type: string;
  };
  event_type: string;
  device: string;
  event_message: string;
  first_alert_time: Date | string;
  event_severity: 'critical' | 'warning' | 'minor';
  incident_ticket_no: string;
  incident_ticket_t_id: string;
  status: 'pending' | 'running' | 'wait_confirm' | 'done' | 'timeout' | 'error' | 'cancelled';
  template: number;
};

export declare type RunningFlowDetail = {
  context: {
    event_id: number;
    flow_id: number;
    global_context: Record<string, string | number>;
    template: string;
    event_message: string;
    platform: string;
    model: string;
    interface: string;
    task_chain: FlowTask[];
  };
  current_action_key: string;
  last_active_time: Date | string;
} & RunningFlowListItem;

export declare type FlowTask = {
  input: {
    key: string;
    model: string;
    flow_id: string;
    dev_name: string;
    platform: string;
  } & Record<string, string | number>;
  end_at: null | Date | string;
  start_at: Date | string;
  action_key: string;
  action_name: string;
  action_type: 'Qapp' | 'smart_it' | 'local_task' | 'SNow';
  description: string;
  task_or_ticket_id: string;
  task_num: string | null;
  condition_exp: null | string;
  condition_desc: null | string;
  output: null | string;
};

export interface OperateEventBody {
  operation_status?: string;
}

export interface MuteRuleBody {
  hostname: string;
  brief: string;
  message: string;
}
