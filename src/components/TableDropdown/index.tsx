import React from 'react';
import classnames from 'classnames';
import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Menu, Button } from 'antd';
import { ConfigConsumer } from 'antd/lib/config-provider/context';
import type { ConfigConsumerProps } from 'antd/lib/config-provider/context';
import './index.less';

export interface DropdownProps {
  className?: string;
  style?: React.CSSProperties;
  menus?: {
    name: React.ReactNode;
    key: string;
    disabled?: boolean;
  }[];
  onSelect?: (key: string) => void;
  disabled?: boolean;
}

/**
 * 默认的 index 列容器，提供一个好看的 index
 * @param param0
 */
const TableDropdown: React.FC<DropdownProps> = ({
  children,
  menus = [],
  onSelect,
  className,
  style,
  disabled = false,
}) => (
  <ConfigConsumer>
    {({ getPrefixCls }: ConfigConsumerProps) => {
      const tempClassName = getPrefixCls('pro-table-dropdown');
      const menu = (
        <Menu onClick={(params) => onSelect && onSelect(params.key as string)}>
          {menus.map((item) => (
            <Menu.Item disabled={item.disabled} key={item.key}>
              {item.name}
            </Menu.Item>
          ))}
        </Menu>
      );
      return (
        <Dropdown
          overlay={menu}
          className={classnames(tempClassName, className)}
          disabled={disabled}
        >
          <Button type="link" style={style}>
            {children} <DownOutlined />
          </Button>
        </Dropdown>
      );
    }}
  </ConfigConsumer>
);

export default TableDropdown;
