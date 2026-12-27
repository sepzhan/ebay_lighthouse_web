import type React from 'react';

export declare type rawQuery = {
  tab?: string;
  pageSize?: number;
  current?: number;
  filter?: Record<string, React.ReactText[] | null>;
  sorter?: undefined | Record<string, 'descend' | 'ascend' | null>;
} & Record<string, any>;

export declare type processedQuery = {
  page?: number;
  pageSize?: number;
  ordering?: string;
} & Record<string, any>;

export interface queryHandler {
  (params: rawQuery): processedQuery;
}

interface extraQueryParam {
  key: string;
  condition: 'addIfNotExists' | 'addAlways' | 'replace';
  value: string | number | string[] | number[];
}

declare type ParamHandler = (
  oldParams: Record<string, any>,
  newParams: Record<string, any>,
  fields: string,
) => void;
declare type FieldsTransform = Record<string, ParamHandler>;
