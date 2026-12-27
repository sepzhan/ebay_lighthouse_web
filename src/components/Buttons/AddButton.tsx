import React from 'react';
import { Tooltip } from 'antd';
import { FileAddOutlined } from '@ant-design/icons';

interface AddButtonProps {
  onClick: (e: any) => any;
}

const AddButton: React.FC<AddButtonProps> = ({ onClick, ...rest }) => {
  return (
    <Tooltip title="Add New">
      <span className="ant-pro-table-list-toolbar-setting-item" onClick={onClick} {...rest}>
        {<FileAddOutlined />}
      </span>
    </Tooltip>
  );
};

export default AddButton;
