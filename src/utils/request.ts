/** Request 网络请求工具 更详细的 api 文档: https://github.com/umijs/umi-request */
import { notification } from 'antd';
import { stringify } from 'querystring';
import type { ResponseError } from 'umi-request';
import { extend } from 'umi-request';

const codeMessage: Record<number, string> = {
  200: 'Request Succeeded',
  201: 'Update Succeeded',
  204: 'Delete Succeeded',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  406: 'Not Acceptable',
  408: 'Request Timeout',
  410: 'Gone',
  422: 'Unprocessable Entity',
  500: 'Internal Server Error. Please contact Lighthouse Team',
  502: 'Gateway Error',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

declare type Http400InfoProps = {
  error:
    | 'invaild_fields'
    | 'valid_together_error'
    | 'third_party_error'
    | 'unable_to_delete'
    | 'Duplicate_mac';
  detail: Record<string, string[]>;
};

export class Http400 extends Error {
  info: Http400InfoProps;
  constructor(info: Http400InfoProps) {
    super();
    this.message = '';
    this.info = info;
    this.stack = new Error().stack;
    this.name = 'Http400';
  }
}

/**
 * @zh-CN 异常处理程序
 * @en-US Exception handler
 */
const errorHandler = (error: ResponseError): Response => {
  const { response } = error;
  if (!response) {
    notification.error({
      description: 'Your network is abnormal and cannot connect to the server',
      message: 'Network anomaly',
    });
    return response;
  }
  if (response.status === 400) {
    throw new Http400(error.data);
  }
  if (response.status === 401) {
    notification.error({
      message: '401 Unauthorized',
      description: `Please make sure you have the permission`,
    });
    const queryString = stringify({
      redirect: window.location.href,
    });
    window.location.href = `/auth/login?${queryString}`;
  } else if (response.status === 403) {
    notification.error({
      message: '403 Forbidden',
      description: `Please make sure you have the permission`,
    });
    throw new Error();
  } else {
    const errorText = codeMessage[response.status] || response.statusText;
    const { status, url } = response;

    notification.error({
      message: `Request error ${status}: ${url}`,
      description: errorText,
    });
    throw new Error();
  }
  return response;
};

/**
 * @en-US Configure the default parameters for request
 * @zh-CN 配置request请求时的默认参数
 */
const request = extend({
  errorHandler, // default error handling
  credentials: 'include', // Does the default request bring cookies
});

export default request;
