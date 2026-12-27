import type { FormInstance } from 'antd';
import { notification } from 'antd';
import moment from 'moment';
import { parse } from 'querystring';
import type { MutableRefObject } from 'react';
import { history } from 'umi';

import type {
  extraQueryParam,
  FieldsTransform,
  ParamHandler,
  processedQuery,
  queryHandler,
  rawQuery,
} from '@/utils/data';
import request from '@/utils/request';

/* eslint no-useless-escape:0 */
const reg =
  /(((^https?:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+(?::\d+)?|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)$/;

export const IPReg =
  /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

export const isUrl = (path: string): boolean => reg.test(path);

export const isAntDesignPro = (): boolean => {
  if (ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION === 'site') {
    return true;
  }
  return window.location.hostname === 'preview.pro.ant.design';
};

// For the official demo.tsx site, it is used to turn off features that are not needed in the real development environment
export const isAntDesignProOrDev = (): boolean => {
  const { NODE_ENV } = process.env;
  if (NODE_ENV === 'development') {
    return true;
  }
  return isAntDesignPro();
};

export const getPageQuery = () => parse(window.location.href.split('?')[1]);

const mergeArray = (ele1: any, ele2: any) => {
  let ret;
  if (Array.isArray(ele1) && Array.isArray(ele2)) {
    ret = [...ele1, ...ele2];
  } else if (Array.isArray(ele1) && !Array.isArray(ele2)) {
    ret = [ele2, ...ele1];
  } else if (!Array.isArray(ele1) && Array.isArray(ele2)) {
    ret = [ele1, ...ele2];
  } else {
    ret = [ele1, ele2];
  }
  return ret;
};

export const addExtraQuery = (params: object, extraQuerys: extraQueryParam[]): void => {
  extraQuerys.forEach((item) => {
    if (item.condition === 'addIfNotExists' && !(item.key in params)) {
      params[item.key] = item.value;
    } else if (item.condition === 'addAlways') {
      params[item.key] = item.key in params ? mergeArray(item.value, params[item.key]) : item.value;
    }
  });
};

export const handleQueryParams: queryHandler = (params) => {
  let ordering = '';
  // handle sorter
  if (params.sorter && Object.keys(params.sorter).length >= 1) {
    const [sortKey, sortOrder] = Object.entries(params.sorter)[0];
    ordering = sortOrder === 'ascend' ? sortKey : `-${sortKey}`;
  }
  const query: processedQuery = { page: params.current, pageSize: params.pageSize };
  if (ordering) {
    query.ordering = ordering;
  }
  const reservedFields = ['filter', 'sorter', 'current'];
  Object.entries(params).forEach(([key, value]) => {
    if (reservedFields.indexOf(key) === -1) {
      query[key] = value;
    }
  });
  return query;
};

export const handleDatetimeRangeParamV2: ParamHandler = (oldParams, newParams, field) => {
  let [startTime, endTime] = oldParams[field];
  startTime = moment(startTime).format();
  endTime = moment(endTime).format();
  newParams[`${field}__range`] = `${startTime},${endTime}`;
};

export const handleDatetimeRangeParam: ParamHandler = (oldParams, newParams, field) => {
  let [startTime, endTime] = oldParams[field];
  startTime = moment(startTime).format();
  endTime = moment(endTime).format();
  newParams[`${field}__gte`] = startTime;
  newParams[`${field}__lte`] = endTime;
};

export const handleDateRangeParam: ParamHandler = (oldParams, newParams, field) => {
  const [startTime, endTime] = oldParams[field];
  newParams[`${field}__gte`] = startTime;
  newParams[`${field}__lte`] = endTime;
};

export const handleMultiValueParam: ParamHandler = (oldParams, newParams, field) => {
  const multiValues = oldParams[field] instanceof Array ? oldParams[field] : [oldParams[field]];
  if (multiValues.length === 1) {
    newParams[field] = `${multiValues[0]}`;
  } else if (multiValues.length >= 1) {
    newParams[`${field}__in`] = multiValues.join(',');
  }
};

export const handlePartialValueParam: ParamHandler = (oldParams, newParams, field) => {
  if (oldParams[field]) {
    newParams[`${field}__icontains`] = oldParams[field];
  }
};

export const handleLabelInValue: ParamHandler = (oldParams, newParams, field) => {
  newParams[field] = oldParams[field].map((item: { value: any }) => item.value);
  handleMultiValueParam(newParams, newParams, field);
};

export const handleQueryParamsBeforeSubmit = (
  params: Record<string, any>,
  fieldsTransform: FieldsTransform,
  defaultFieldsTransform = handleMultiValueParam,
) => {
  const newParams = {};
  Object.keys(params).forEach((field) => {
    if (fieldsTransform[field]) {
      fieldsTransform[field](params, newParams, field);
    } else {
      defaultFieldsTransform(params, newParams, field);
    }
  });
  return newParams;
};

export const range = (start: number, end: number, step: number = 1): number[] => {
  return Array.from(
    Array.from(Array(Math.ceil((end - start) / step)).keys()),
    (x) => start + x * step,
  );
};

export const queryItemList = async (
  url: string,
  params: rawQuery,
  setCurrentQueries?: any,
  setHasData?: any,
) => {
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
};

export const waitTime = (time: number = 1000) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, time);
  });
};

const debounceTimeouts: Record<string, number> = {};
export const callWithDebounce = async (
  func: () => Promise<any>,
  key: string,
  debounceTime: number,
) => {
  const identifier = Math.random();
  debounceTimeouts[key] = identifier;
  await waitTime(debounceTime);
  if (debounceTimeouts[key] === identifier) {
    return await func();
  }
  return null;
};

export function objToQuerystring(obj: Record<string, any>, prefix?: string): string {
  const str = [];
  let p;
  for (p in obj) {
    if (obj.hasOwnProperty(p)) {
      const k = prefix ? `${prefix}[${p}]` : p;
      const v = obj[p];
      str.push(
        v !== null && typeof v === 'object'
          ? objToQuerystring(v, k)
          : `${encodeURIComponent(k)}=${encodeURIComponent(v)}`,
      );
    }
  }
  return str.join('&');
}

export const updateUrlFilters = (params: Record<string, any>) => {
  params = Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(params).filter(([_, v]) => (Array.isArray(v) ? v.length > 0 : true)),
  );
  // return if no filter applied
  if (Object.keys(params).length === 0) {
    history.push(`${history.location.pathname}${history.location.hash}`);
    return;
  }
  const filters = JSON.stringify(params);
  const queryFromHistory = parse(history.location.search);
  const filtersFromHistory = queryFromHistory['?filters'];
  if (filters === filtersFromHistory) return;
  const query = { filters };
  const querystring = objToQuerystring(query);
  history.push(`${history.location.pathname}?${querystring}${history.location.hash}`);
};

export const loadUrlFilters = (formRef: MutableRefObject<FormInstance | undefined>) => {
  const queryFromHistory = parse(history.location.search);
  const filtersFromHistory = queryFromHistory['?filters'];
  if (!filtersFromHistory) return null;
  let filters;
  try {
    filters = JSON.parse(filtersFromHistory as string);
  } catch (e) {
    notification.warn({
      message: ` Cannot Parse Filter`,
      description: `${filtersFromHistory}`,
    });
    return null;
  }
  if (typeof filters === 'object') {
    formRef.current?.setFieldsValue(filters);
    formRef.current?.submit();
    return filters;
  }
  notification.warn({
    message: ` Wrong Filter`,
    description: `${filters}`,
  });
  return null;
};
export const updateUrlState = (stateName: string, state: string | number | boolean | null) => {
  const queryFromHistory = parse(history.location.search);
  const query = { ...queryFromHistory, [stateName]: state };
  const querystring = objToQuerystring(query);
  history.push(`${history.location.pathname}?${querystring}${history.location.hash}`);
};

export const loadUrlState = (
  stateName: string,
  setStateAction: any,
  transformFunction?: (s: string) => any,
) => {
  const filter: any = parse(history.location.search);
  if (!filter['?filters']) return null;
  const query = JSON.parse(filter['?filters']);
  if (!query[stateName]) return null;
  if (transformFunction) {
    setStateAction(transformFunction(query[stateName] as string));
  } else {
    setStateAction(query[stateName]);
  }
  return null;
};

export const secondsToHHMMSS = (sec_num: number) => {
  let hours: string | number = Math.floor(sec_num / 3600);
  let minutes: string | number = Math.floor((sec_num - hours * 3600) / 60);
  let seconds: string | number = sec_num - hours * 3600 - minutes * 60;

  if (hours < 10) hours = `0${hours}`;
  if (minutes < 10) minutes = `0${minutes}`;
  if (seconds < 10) seconds = `0${seconds}`;
  return `${hours}:${minutes}:${seconds}`;
};

export const toPrettyString = (s: any) => {
  try {
    return JSON.stringify(s);
  } catch (e) {
    return s.toString();
  }
};
export const macReg =
  /^(([0-9a-fA-F]{12})|(([0-9a-fA-F]{2}[-]){5}[0-9a-fA-F]{2})|(([0-9a-fA-F]{2}[:]){5}[0-9a-fA-F]{2})|(([0-9a-fA-F]{4}\.){2}[0-9a-fA-F]{4}))$/;

export const macVariantHandlers = [
  {
    variant: /^[0-9a-fA-F]{12}$/,
    handler: (s: string) =>
      `${s.slice(0, 2)}:${s.slice(2, 4)}:${s.slice(4, 6)}:${s.slice(6, 8)}:${s.slice(
        8,
        10,
      )}:${s.slice(10, 12)}`,
  },
  {
    variant: /^([0-9a-fA-F]{2}[-]){5}[0-9a-fA-F]{2}$/,
    handler: (s: string) => s.replaceAll('-', ':'),
  },
  {
    variant: /^([0-9a-fA-F]{4}\.){2}[0-9a-fA-F]{4}$/,
    handler: (s: string) =>
      `${s.slice(0, 2)}:${s.slice(2, 4)}:${s.slice(5, 7)}:${s.slice(7, 9)}:${s.slice(
        10,
        12,
      )}:${s.slice(12, 14)}`,
  },
];
export const handleMACParam: ParamHandler = (oldParams, newParams, field) => {
  const values: string[] = [];
  oldParams[field]
    .split(',')
    .map((item: string) => item.trim())
    .forEach((item: string) => {
      let flag = true;
      macVariantHandlers.forEach(({ variant, handler }) => {
        if (variant.test(item)) {
          values.push(handler(item));
          flag = false;
        }
      });
      if (flag) {
        values.push(item);
      }
    });
  oldParams[field] = values;
  handleMultiValueParam(oldParams, newParams, field);
};

export const convertLastSyncTime = (text: string | Date) => {
  const duration = moment.duration(moment().diff(moment(text)));
  const textArray = [
    [duration.days(), 'd'],
    [duration.hours(), 'h'],
    [duration.minutes(), 'm'],
    [duration.seconds(), 's'],
  ]
    .map(([dur, s]) => {
      if (dur > 0) {
        return `${dur}${s}`;
      }
      return '';
    })
    .filter((i) => i !== '');
  textArray.push('ago');
  return textArray.join(' ');
};
