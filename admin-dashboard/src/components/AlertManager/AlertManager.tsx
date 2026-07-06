import { useState, useEffect } from 'react';
import {
  Card, Table, Button, Space, Tag, Typography, App, Badge, Divider,
} from 'antd';
import {
  BellOutlined, CheckOutlined, DeleteOutlined, WarningOutlined,
  ThunderboltOutlined, ShopOutlined, SafetyCertificateOutlined,
} from '@ant-design/icons';
import { collection, query, orderBy, doc, updateDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { mockAlerts } from '../../mockData';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function AlertManager() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { message } = App.useApp();

  useEffect(() => {
    setAlerts(mockAlerts as any);
    setLoading(false);
    loadFromFirebase();
  }, []);

  const loadFromFirebase = async () => {
    try {
      const alertsSnap = await query(collection(db, 'alerts'), orderBy('createdAt', 'desc'));
      const qs = await getDocs(alertsSnap);
      if (!qs.empty) {
        const realAlerts = qs.docs.map(d => ({ id: d.id, ...d.data() }));
        setAlerts(realAlerts);
      }
    } catch (_) {}
  };

  const handleMarkRead = async (alertId: string) => {
    try {
      await updateDoc(doc(db, 'alerts', alertId), { read: true });
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, read: true } : a));
      message.success('Marked as read');
    } catch (_) { message.error('Failed to update'); }
  };

  const handleDelete = async (alertId: string) => {
    try {
      await deleteDoc(doc(db, 'alerts', alertId));
      setAlerts(prev => prev.filter(a => a.id !== alertId));
      message.success('Alert deleted');
    } catch (_) { message.error('Failed to delete'); }
  };

  const handleMarkAllRead = async () => {
    const unread = alerts.filter((a) => !a.read);
    for (const alert of unread) {
      try {
        await updateDoc(doc(db, 'alerts', alert.id), { read: true });
      } catch (_) {}
    }
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
    message.success('All alerts marked as read');
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical_facility': return <WarningOutlined style={{ color: '#FF5252' }} />;
      case 'loadshedding_reminder': return <ThunderboltOutlined style={{ color: '#FFD54F' }} />;
      case 'marketplace_quote': return <ShopOutlined style={{ color: '#00FF88' }} />;
      default: return <BellOutlined />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical_facility': return 'red';
      case 'loadshedding_reminder': return 'orange';
      case 'marketplace_quote': return 'green';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: 'Type', dataIndex: 'type', key: 'type',
      render: (type: string) => (
        <Tag icon={getAlertIcon(type)} color={getTypeColor(type)} style={{ borderRadius: 8, padding: '4px 12px' }}>
          {type.replace(/_/g, ' ')}
        </Tag>
      ),
    },
    {
      title: 'Message', dataIndex: 'message', key: 'message',
      render: (text: string, record: any) => (
        <Space>
          {!record.read && <Badge status="processing" color="#00FF88" />}
          <span style={{ fontWeight: record.read ? 'normal' : 600, color: '#F1F5F9' }}>{text}</span>
        </Space>
      ),
    },
    {
      title: 'User ID', dataIndex: 'userId', key: 'userId',
      render: (id: string) => <Text copyable style={{ fontSize: 12, color: '#94A3B8' }}>{id?.substring(0, 8)}...</Text>,
    },
    {
      title: 'Created', dataIndex: 'createdAt', key: 'createdAt',
      render: (date: Date) => dayjs(date).format('MMM D, HH:mm'),
      sorter: (a: any, b: any) => a.createdAt - b.createdAt,
      defaultSortOrder: 'descend' as const,
    },
    {
      title: 'Actions', key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {!record.read && (
            <Button type="link" icon={<CheckOutlined />} onClick={() => handleMarkRead(record.id)} style={{ color: '#00FF88' }}>
              Read
            </Button>
          )}
          <Button type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <Space size={12}>
            <BellOutlined style={{ fontSize: 28, color: unreadCount > 0 ? '#FFD54F' : '#00E5FF' }} />
            <div>
              <Title level={3} style={{ margin: 0, fontFamily: 'Outfit' }}>
                Alert Management
                {unreadCount > 0 && <Tag color="gold" style={{ marginLeft: 12, borderRadius: 20 }}>{unreadCount} unread</Tag>}
              </Title>
              <Text style={{ color: '#94A3B8' }}>System-wide alerts and push notifications</Text>
            </div>
          </Space>
          {unreadCount > 0 && (
            <Button icon={<CheckOutlined />} onClick={handleMarkAllRead} style={{ height: 40, borderRadius: 12, fontWeight: 500 }}>
              Mark All Read
            </Button>
          )}
        </div>

        <Card className="glass-panel" bordered={false}>
          <Table
            dataSource={alerts}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 25 }}
          />
        </Card>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
        <div style={{ textAlign: 'center', padding: '4px 0' }}>
          <Text style={{ color: '#62748C', fontSize: 10, letterSpacing: 1 }}>
            SADC RENEWBRIDGE • REAL-TIME ALERT MONITORING
          </Text>
        </div>
      </Space>
    </div>
  );
}
