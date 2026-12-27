import { Result, Button } from 'antd';

export default () => (
  <Result
    status="403"
    title="403"
    style={{
      background: 'none',
    }}
    subTitle="Sorry, you don't have access to this page."
    extra={
      <Button type="primary" href="https://secureaccess.corp.ebay.com/" target="_blank">
        Apply for access
      </Button>
    }
  />
);
