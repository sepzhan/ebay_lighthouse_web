import type { ProSchemaValueEnumObj } from '@ant-design/pro-utils';

export const tabMapping = {
  active: 'active',
  unack: 'unack',
  inProgress: 'inProgress',
  historical: 'historical',
};

export const severityColor = {
  harmless: 'green',
  minor: 'blue',
  warning: 'orange',
  critical: 'red',
};

export const fieldValueEnum: Record<
  'severity' | 'recovered' | 'operation_status' | 'selfHealingStatus' | 'flowResultStatus',
  ProSchemaValueEnumObj & Record<string, { text: string }>
> = {
  severity: {
    harmless: { text: 'Harmless' },
    minor: { text: 'Minor' },
    warning: { text: 'Warning' },
    critical: { text: 'Critical' },
  },
  recovered: {
    yes: { text: 'Yes' },
    no: { text: 'No' },
    nfl: { text: 'Yes' },
    flapping: { text: 'Flapping' },
  },
  operation_status: {
    unack: { text: 'Unacknowledged' },
    acked: { text: 'Acknowledged' },
    troubleshooting: { text: 'Troubleshooting' },
    RCD: { text: 'RCD' },
    resolved: { text: 'Resolved' },
    closed: { text: 'Maintenance' },
    'self-healing': { text: 'self-healing' },
  },
  selfHealingStatus: {
    pending: { text: 'Pending' },
    done: { text: 'Self Healed' },
    error: { text: 'Error' },
    timeout: { text: 'Timeout' },
    cancelled: { text: 'Cancelled' },
  },
  flowResultStatus: {
    no_result: { text: 'Pending' },
    done: { text: 'Self Healed' },
    error: { text: 'Error' },
    timeout: { text: 'Timeout' },
    cancelled: { text: 'Cancelled' },
  },
};

export const errorStates = ['error'];
export const timeoutStates = ['timeout'];
export const cancelledStates = ['cancelled'];
export const pendingStates = ['running', 'pending', 'wait_confirm', 'no_result'];
export const doneStates = ['done'];
export const statesMapping = {
  pending: pendingStates,
  done: doneStates,
  error: errorStates,
  timeout: timeoutStates,
  cancelled: cancelledStates,
};
