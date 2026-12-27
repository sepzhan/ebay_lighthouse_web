import React, { useState } from 'react';

import { Button } from 'antd';

import type { ButtonProps } from 'antd';

type CompoundedComponent = React.ForwardRefExoticComponent<
  ButtonProps & { onClick: () => Promise<any> } & React.RefAttributes<HTMLElement>
>;

const RequestButton: CompoundedComponent = ((props) => {
  const { onClick } = props;
  const [loading, setLoading] = useState<boolean>(false);
  return (
    <Button
      {...props}
      loading={loading}
      onClick={() => {
        setLoading(true);
        onClick().then(() => setLoading(false));
      }}
    />
  );
}) as CompoundedComponent;

export default RequestButton;
