import request from '@/utils/request';

import type { rawQuery } from '@/utils/data';
import type { OperateEventBody, MuteRuleBody, TakeNoteType } from './data';

import { handleQueryParams, queryItemList } from '@/utils/utils';
import { tabMapping } from './const';

export const eventUrl = '/lighthouse/api/v1/alert/event/';
export const archivedEventUrl = '/lighthouse/api/v1/alert/archived_event/';
const muteRuleUrl = '/lighthouse/api/v1/alert/mute_rule/';
const unreadUrl = '/lighthouse/api/v1/alert/unread';
const markAsReadUrl = '/lighthouse/api/v1/alert/read';
const createTicketUrl = '/lighthouse/api/v1/alert/event/incident_ticket/';
export const runningFlowUrl = '/lighthouse_flow/api/v1/flow/flow-run/';
const getCoordinatorUrl = '/lighthouse/api/v1/get_cr_coordinator';
const takeNoteUrl = '/lighthouse/api/v1/alert/bulk_creation_note/';

export async function queryEvent(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  // handle tab
  const url = params.tab === tabMapping.historical ? archivedEventUrl : eventUrl;
  if (params?.tab === tabMapping.unack) {
    delete params.operation_status__in;
    params.operation_status = 'unack';
  }
  if (params?.tab === tabMapping.inProgress) {
    params.operation_status__in = ['acked', 'troubleshooting', 'RCD'].join(',');
  }
  delete params.tab;
  // handle common params
  const processedParams = handleQueryParams(params);
  if (setCurrentQueries) {
    setCurrentQueries(processedParams);
  }
  const data = await request(url, {
    params: processedParams,
  });
  if (setHasData) {
    if (data.count === 0) {
      setHasData(false);
    } else {
      setHasData(true);
    }
  }
  return {
    data: data.results,
    success: true,
    total: data.count,
  };
}

export async function queryNote(params: rawQuery, tab: string) {
  const processedParams = handleQueryParams(params);
  const url = tab === tabMapping.historical ? archivedEventUrl : eventUrl;
  const data = await request(`${url}${params.event_id}/note/`, {
    params: processedParams,
  });
  return {
    data: data.results,
    success: true,
    total: data.count,
  };
}

export async function editAnyNote(eventId: number, id: number, data: any) {
  return await request.patch(`${eventUrl}${eventId}/any_note/${id}/`, { data });
}

export async function deleteAnyNote(eventId: number, id: number) {
  return await request.delete(`${eventUrl}${eventId}/any_note/${id}/`);
}

export async function editNote(eventId: number, id: number, data: any) {
  return await request.patch(`${eventUrl}${eventId}/note/${id}/`, { data });
}

export async function deleteNote(eventId: number, id: number) {
  return await request.delete(`${eventUrl}${eventId}/note/${id}/`);
}

export async function takeNote(data: TakeNoteType) {
  return await request.post(takeNoteUrl, { data });
}

export async function getCoordinator(cr: string) {
  return await request.get(`${getCoordinatorUrl}/${cr}/`);
}

export async function queryMuteRule(params: rawQuery) {
  return await queryItemList(muteRuleUrl, params);
}

export async function queryRunningFlow(params: rawQuery, setCurrentQueries: any, setHasData: any) {
  const processedParams = handleQueryParams(params);
  if (setCurrentQueries) {
    setCurrentQueries(processedParams);
  }
  const data = await request(runningFlowUrl, {
    params: processedParams,
  });
  if (setHasData) {
    if (data.count === 0) {
      setHasData(false);
    } else {
      setHasData(true);
    }
  }
  return {
    data: data.results.map((i: any) => ({ ...i, event_type: i.event_detail.event_type })),
    success: true,
    total: data.count,
  };
}

export async function fetchRunningFlowDetail(id: number) {
  return await request.get(`${runningFlowUrl}${id}/`);
}

export async function operateEvent(id: number, data: OperateEventBody) {
  return await request.patch(`${eventUrl}${id}/`, { data });
}

export async function addMuteRule(data: MuteRuleBody[]) {
  const newData = data.map((d) => ({ host_name: d.hostname, brief: d.brief, message: d.message }));
  return await request.post(muteRuleUrl, { data: newData });
}

export async function fetchUnreadEvents() {
  return await request.get(unreadUrl);
}

export async function markAsRead(id: number) {
  return await request.post(markAsReadUrl, { data: { id } });
}

export async function linkTicket(id: number, ticketNumber: string) {
  return await request.patch(`${eventUrl}${id}/`, { data: { incident_ticket_no: ticketNumber } });
}

export async function createTicket(id: number) {
  return await request.post(createTicketUrl, { data: { event_id: id } });
}

export async function deleteMuteRule(id: number) {
  return await request.delete(`${muteRuleUrl}${id}/`);
}

export async function fetchAlert(id: number, page: number, tab: string) {
  const url = tab === tabMapping.historical ? archivedEventUrl : eventUrl;
  const data = await request.get(`${url}${id}/alert?page=${page}`);
  return {
    data: data.results,
    success: true,
    total: data.count,
  };
}
