import React, { useState, useRef, useEffect } from 'react';
import moment from 'moment';
// @ts-ignore
import { CSVLink } from 'react-csv';
import { Progress, Tooltip } from 'antd';
import { CloudDownloadOutlined } from '@ant-design/icons';
import request from '@/utils/request';
import { range } from '@/utils/utils';
import { MAX_PAGE_SIZE } from '@/utils/const';
import classNames from 'classnames';
import style from './index.less';
import { useSelector } from 'umi';
import { PreferenceSelector } from '@/utils/selectors';

export interface DownloadCSVButtonProps<T> {
  params: Record<string, string | number>;
  url: string;
  headers: CSVHeader[];
  handleData?: (data: T[]) => any;
  hasData: boolean;
  fileName?: string;
}

export interface CSVHeader {
  label: string;
  key: string;
}

export declare type CSVActionType = {
  link: {
    click: () => void;
  };
};

export const DownloadCSVButton: React.FC<DownloadCSVButtonProps<any>> = ({
  params,
  url,
  headers,
  handleData,
  hasData,
  fileName,
}) => {
  const [downloadProgress, setDownloadProgress] = useState<undefined | number>(undefined);
  const [CSVData, setCSVData] = useState<Record<string, any>[]>([]);
  const linkRef = useRef<CSVActionType>(null);
  const preference = useSelector(PreferenceSelector);

  useEffect(() => {
    if (CSVData.length) {
      setTimeout(() => linkRef.current?.link.click());
    }
  }, [CSVData]);

  const download = async () => {
    const firstQuery = await request(url, {
      params: { ...params, page: 1, pageSize: MAX_PAGE_SIZE },
    });
    const round = Math.ceil(firstQuery.count / MAX_PAGE_SIZE);
    if (round === 1) {
      setDownloadProgress(100);
      setTimeout(() => setDownloadProgress(undefined), 5000);
      return firstQuery.results;
    }
    setDownloadProgress(Math.floor(100 / round));
    let data: Record<string, any>[] = firstQuery.results.slice();
    const pages = range(2, round + 1);
    for await (const currentPage of pages) {
      const segment = await request(url, {
        params: { ...params, page: currentPage, pageSize: MAX_PAGE_SIZE },
      });
      data = data.concat(segment.results);
      setDownloadProgress(Math.floor((100 / round) * currentPage));
    }
    setDownloadProgress(100);
    setTimeout(() => setDownloadProgress(undefined), 5000);
    return data;
  };
  const pageName = window.location.pathname.split('/').slice(1).join('-');
  const modelPageName = window.location.pathname.split('/').slice(1, 3).join('-') + fileName;
  const ButtonClassNames = hasData
    ? ['ant-pro-table-list-toolbar-setting-item']
    : ['ant-pro-table-list-toolbar-setting-item', style.buttonDisabled];
  const onClick = () => {
    setDownloadProgress(0);
    download().then((data) => {
      if (handleData) {
        setCSVData(handleData(data));
      } else {
        setCSVData(data);
      }
    });
  };
  const timezone = /\((.+?)\)/.exec(preference?.timezone.label || '');
  // let timezoneLabel;
  // if (timezone) {
  //   // eslint-disable-next-line prefer-destructuring
  //   timezoneLabel = timezone[0].replace(':00', 'h');
  // } else {
  //   timezoneLabel = '';
  // }

  return (
    <div>
      {downloadProgress === undefined ? (
        <Tooltip title="Download result">
          <span className={classNames(...ButtonClassNames)} onClick={hasData ? onClick : () => {}}>
            {<CloudDownloadOutlined />}
          </span>
        </Tooltip>
      ) : (
        <Progress type="circle" percent={downloadProgress} width={24} />
      )}
      <CSVLink
        headers={headers}
        data={CSVData}
        filename={`${fileName ? modelPageName : pageName} ${moment().format(
          'YYYY-MM-DD HH_mm_ss',
        )} ${timezone ? timezone[0].replace(':00', 'h') : ''}.csv`}
        ref={linkRef}
        target="_blank"
      />
    </div>
  );
};

export default DownloadCSVButton;
