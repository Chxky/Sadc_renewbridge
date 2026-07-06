import { Button, Result } from 'antd';

export default function SentryFallback() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #0D1B2A 0%, #050B14 100%)',
    }}>
      <Result
        status="error"
        title="Something went wrong"
        subTitle="An unexpected error occurred. Our team has been notified."
        extra={
          <Button type="primary" onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        }
      />
    </div>
  );
}
