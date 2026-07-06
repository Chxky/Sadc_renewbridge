import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Typography, Badge, Space, Modal, Tag } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  ThunderboltOutlined,
  ShopOutlined,
  EnvironmentOutlined,
  BellOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  GlobalOutlined,
  SafetyCertificateOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import logo from '/logo.svg';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const adminMenuItems: MenuProps['items'] = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  {
    key: '/schedules',
    icon: <ThunderboltOutlined />,
    label: 'Schedule Management',
  },
  {
    key: '/installers',
    icon: <ShopOutlined />,
    label: 'Installer Management',
  },
];

const userMenuItems: MenuProps['items'] = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  {
    key: '/facilities',
    icon: <EnvironmentOutlined />,
    label: 'Facilities Map',
  },
  {
    key: '/alerts',
    icon: <BellOutlined />,
    label: 'Alerts',
  },
  {
    key: '/reports',
    icon: <FileTextOutlined />,
    label: 'Reports',
  },
  {
    key: 'greencred',
    icon: <GlobalOutlined />,
    label: 'GreenCred MVP',
  },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [isGreenCredModalOpen, setIsGreenCredModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, signOut } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: user?.fullName || user?.phoneNumber,
    },
    { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Sign Out', danger: true },
  ];

  const handleUserMenu: MenuProps['onClick'] = async ({ key }) => {
    if (key === 'logout') {
      await signOut();
      navigate('/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        className="glass-panel"
        style={{
          margin: '24px 0 24px 24px',
          borderRadius: '24px',
          overflow: 'hidden',
          borderRight: 'none',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            height: 90,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
            marginBottom: '12px',
            padding: '12px 0',
          }}
        >
          {collapsed ? (
            <img src="/vite.svg" alt="SADC RenewBridge" style={{ width: 36, height: 36 }} />
          ) : (
            <img src={logo} alt="SADC RenewBridge" style={{ width: '100%', maxWidth: 180, height: 'auto' }} />
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={isAdmin ? adminMenuItems : userMenuItems}
          onClick={({ key }) => {
            if (key === 'greencred') {
              setIsGreenCredModalOpen(true);
            } else {
              navigate(key);
            }
          }}
          theme="dark"
          style={{ padding: '0 12px' }}
        />
        <div style={{ flex: 1 }} />
        <div
          onClick={toggleDarkMode}
          style={{
            padding: collapsed ? '12px 0' : '12px 16px',
            margin: '0 12px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: 'rgba(255, 255, 255, 0.06)',
            borderRadius: '12px',
            transition: 'all 0.3s',
            color: 'var(--color-text-muted)',
            fontSize: 14,
            gap: 8,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.color = 'var(--color-text-main)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
        >
          {isDarkMode ? <SunOutlined /> : <MoonOutlined />}
          {!collapsed && <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </div>
      </Sider>
      <Layout style={{ background: 'transparent' }}>
        <Header
          className="glass-panel"
          style={{
            margin: '24px 24px 0 24px',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            borderRadius: '20px',
            height: 72,
          }}
        >
          <Space size="middle">
            {!isAdmin && (
              <Tag color="gold" style={{ borderRadius: 20, padding: '4px 16px', margin: 0 }}>Field Officer</Tag>
            )}
            {isAdmin && (
              <Tag icon={<SafetyCertificateOutlined />} color="green" style={{ borderRadius: 20, padding: '4px 16px', margin: 0 }}>SADC Administrator</Tag>
            )}
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenu }}>
              <Space className="glass-card" style={{ cursor: 'pointer', padding: '6px 16px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Avatar
                  size="small"
                  icon={<UserOutlined />}
                  style={{ backgroundColor: '#00FF88', color: '#050B14' }}
                />
                <Text style={{ fontWeight: 500 }}>{user?.fullName || user?.phoneNumber || 'Admin User'}</Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '32px',
            minHeight: 280,
            overflowY: 'auto'
          }}
        >
          <Outlet />
        </Content>
      </Layout>
      <Modal 
        title={<Space><GlobalOutlined style={{color: '#00FF88'}}/> GreenCred MVP</Space>}
        open={isGreenCredModalOpen}
        onOk={() => {
          setIsGreenCredModalOpen(false);
          window.open('https://greencred-mvp.vercel.app', '_blank');
        }}
        onCancel={() => setIsGreenCredModalOpen(false)}
        okText="Access GreenCred Dashboard"
        cancelText="Close"
      >
        <Typography.Paragraph>
          GreenCred is the national clean energy incentive platform for Zimbabwe. 
          As part of the Zimbabwe Digital Trust Ecosystem, you can manage 
          household energy credits and ambassadorships directly from the GreenCred Dashboard.
        </Typography.Paragraph>
      </Modal>
    </Layout>
  );
}
