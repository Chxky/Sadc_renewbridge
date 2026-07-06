import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import Sentry, { initSentry } from './config/sentry';
import SentryFallback from './components/SentryFallback';
import './index.css';

const themeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#00FF88',
    colorSuccess: '#00FF88',
    colorWarning: '#FFD54F',
    colorError: '#FF5252',
    colorInfo: '#00E5FF',
    borderRadius: 12,
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    colorBgBase: '#050B14',
    colorBgContainer: 'rgba(10, 15, 28, 0.45)',
    colorBgElevated: 'rgba(20, 28, 48, 0.7)',
    colorBorder: 'rgba(255, 255, 255, 0.06)',
    colorText: '#F1F5F9',
    colorTextSecondary: '#94A3B8',
  },
  components: {
    Layout: {
      headerBg: 'transparent',
      siderBg: 'transparent',
      bodyBg: 'transparent',
    },
    Card: {
      colorBgContainer: 'transparent',
      colorBorderSecondary: 'rgba(255, 255, 255, 0.04)',
    },
    Menu: {
      darkItemBg: 'transparent',
      itemBg: 'transparent',
    },
    Button: {
      borderRadius: 8,
      colorPrimary: '#00FF88',
    }
  }
};

initSentry();

const Fallback = SentryFallback;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider theme={themeConfig}>
      <BrowserRouter>
        <AuthProvider>
          <Sentry.ErrorBoundary fallback={<Fallback />}>
            <App />
          </Sentry.ErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>,
);
