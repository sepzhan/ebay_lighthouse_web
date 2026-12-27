import * as React from 'react';
import classNames from 'classnames';
import { Badge } from 'antd';

interface DefaultExpandIconProps<RecordType> {
  prefixCls: string;
  onExpand: (record: RecordType, e: React.MouseEvent<HTMLElement>) => void;
  record: RecordType;
  expanded: boolean;
  expandable: boolean;
}

declare type onExpandRequestType = (expanded: boolean) => void;

function renderExpandIcon(
  badgeField: string,
  badgeBackgroundColor: string,
  onExpandRequest: onExpandRequestType,
) {
  return function expandIcon<RecordType>({
    prefixCls,
    onExpand,
    record,
    expanded,
    expandable,
  }: DefaultExpandIconProps<RecordType>) {
    const iconPrefix = `${prefixCls}-row-expand-icon`;

    return (
      <Badge
        count={record[badgeField]}
        size="small"
        style={{ backgroundColor: badgeBackgroundColor }}
      >
        <button
          type="button"
          onClick={(e) => {
            onExpandRequest(expanded);
            onExpand(record, e!);
            e.stopPropagation();
          }}
          className={classNames(iconPrefix, {
            [`${iconPrefix}-spaced`]: !expandable,
            [`${iconPrefix}-expanded`]: expandable && expanded,
            [`${iconPrefix}-collapsed`]: expandable && !expanded,
          })}
          aria-label={expanded ? 'Collapse row' : 'Expand row'}
        />
      </Badge>
    );
  };
}

export default renderExpandIcon;
