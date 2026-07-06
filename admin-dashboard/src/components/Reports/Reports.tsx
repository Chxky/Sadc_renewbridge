import { useState, useEffect } from 'react';
import {
  Card, Row, Col, Typography, Space, Button, Table, Tag, Spin, Switch, Divider,
} from 'antd';
import {
  FileTextOutlined, DownloadOutlined, SafetyCertificateOutlined,
  AuditOutlined, BarChartOutlined, RiseOutlined,
} from '@ant-design/icons';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Cell,
} from 'recharts';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';

const { Title, Text } = Typography;

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [statusLogs, setStatusLogs] = useState<any[]>([]);
  const [scheduleStats, setScheduleStats] = useState<any[]>([]);
  const [sappMode, setSappMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const logsSnap = await getDocs(
        query(collection(db, 'facilityStatusLogs'), orderBy('timestamp', 'desc'), limit(100))
      );
      const logs = logsSnap.docs.map((doc) => {
        const d = doc.data();
        return { id: doc.id, ...d, timestamp: d.timestamp?.toDate() };
      });
      setStatusLogs(logs);

      const scheduleSnap = await getDocs(collection(db, 'loadsheddingSchedules'));
      const schedules = scheduleSnap.docs.map((doc) => doc.data());
      const utilityCounts: Record<string, number> = {};
      schedules.forEach((s) => {
        const u = s.utility || 'Unknown';
        utilityCounts[u] = (utilityCounts[u] || 0) + 1;
      });
      setScheduleStats(
        Object.entries(utilityCounts).map(([name, value]) => ({
          name: name.split(' ')[0], value,
        }))
      );
    } catch (err) {
      console.error('Failed to load report data', err);
    }
    setLoading(false);
  };

  const handleExport = () => {
    let csvData; let filename;
    if (sappMode) {
      filename = `SAPP-Compliance-${new Date().toISOString().substring(0, 10)}.csv`;
      csvData = statusLogs.map((log) => ({
        'Facility ID': log.facilityId,
        'Previous Status': log.oldStatus,
        'Current Status': log.newStatus,
        'Reported By': log.changedBy,
        'Timestamp (UTC)': log.timestamp?.toISOString() || '',
        'SADC Code': 'ZWE',
      }));
    } else {
      filename = `renewbridge-report-${new Date().toISOString().substring(0, 10)}.csv`;
      csvData = statusLogs.map((log) => ({
        FacilityId: log.facilityId, OldStatus: log.oldStatus,
        NewStatus: log.newStatus, ChangedBy: log.changedBy,
        Timestamp: log.timestamp?.toISOString() || '',
      }));
    }
    const csvHeader = Object.keys(csvData[0] || {}).join(',');
    const csvRows = csvData.map((row) => Object.values(row).join(','));
    const csv = [csvHeader, ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;

  const statusChangeData = [
    { name: 'Grid Up', value: statusLogs.filter((l) => l.newStatus === 'grid_up').length, fill: '#00FF88' },
    { name: 'Generator', value: statusLogs.filter((l) => l.newStatus === 'on_generator').length, fill: '#FFD54F' },
    { name: 'Battery', value: statusLogs.filter((l) => l.newStatus === 'on_battery').length, fill: '#00E5FF' },
    { name: 'Critical', value: statusLogs.filter((l) => l.newStatus === 'critical_fuel_low').length, fill: '#FF5252' },
  ];

  const trendData = [
    { month: 'Jan', events: 12, resolved: 10 },
    { month: 'Feb', events: 18, resolved: 15 },
    { month: 'Mar', events: 8, resolved: 7 },
    { month: 'Apr', events: 22, resolved: 18 },
    { month: 'May', events: 15, resolved: 14 },
    { month: 'Jun', events: 10, resolved: 9 },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <Space size={12}>
            <AuditOutlined style={{ fontSize: 28, color: sappMode ? '#00FF88' : '#00E5FF' }} />
            <div>
              <Title level={3} style={{ margin: 0, fontFamily: 'Outfit' }}>
                {sappMode ? <span className="glow-text">SAPP Compliance Reports</span> : 'Reports & Analytics'}
              </Title>
              <Text style={{ color: '#94A3B8' }}>
                {sappMode ? 'Southern African Power Pool — Official Compliance Dashboard' : 'Audit logs, status changes & data exports'}
              </Text>
            </div>
          </Space>
          <Space size="middle">
            <div className="glass-card" style={{ padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <SafetyCertificateOutlined style={{ color: sappMode ? '#00FF88' : '#94A3B8', fontSize: 16 }} />
              <Text style={{ color: sappMode ? '#00FF88' : '#94A3B8', fontWeight: 500 }}>SAPP Mode</Text>
              <Switch checked={sappMode} onChange={setSappMode} />
            </div>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} style={{ height: 44, borderRadius: 12, fontWeight: 600 }}>
              {sappMode ? 'Export SAPP Report' : 'Export CSV'}
            </Button>
          </Space>
        </div>

        <Row gutter={[20, 20]}>
          <Col xs={24} md={12}>
            <Card title={<span style={{ color: '#E2E8F0' }}>Status Changes by Type</span>} className="glass-panel" bordered={false} headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statusChangeData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={60}>
                    {statusChangeData.map((entry, i) => (<Cell key={i} fill={entry.fill} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card title={<span style={{ color: '#E2E8F0' }}>Monthly Incident Trend</span>} className="glass-panel" bordered={false} headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendEvents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5252" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF5252" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="trendResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00FF88" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00FF88" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="month" stroke="#94A3B8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Area type="monotone" dataKey="events" stroke="#FF5252" strokeWidth={2} fillOpacity={1} fill="url(#trendEvents)" name="Incidents" />
                  <Area type="monotone" dataKey="resolved" stroke="#00FF88" strokeWidth={2} fillOpacity={1} fill="url(#trendResolved)" name="Resolved" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        <Card
          title={<Space><FileTextOutlined style={{ color: '#00E5FF' }} /><span style={{ color: '#E2E8F0', fontFamily: 'Outfit' }}>Audit Log — Facility Status Changes</span><Tag color="blue">{statusLogs.length} entries</Tag></Space>}
          className="glass-panel" bordered={false} headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
        >
          <Table
            dataSource={statusLogs.slice(0, 50)}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            columns={[
              { title: 'Facility ID', dataIndex: 'facilityId', key: 'facilityId', render: (v: string) => <Text style={{ fontWeight: 500, color: '#00E5FF' }}>{v}</Text> },
              {
                title: 'Status Change', key: 'change',
                render: (_: any, record: any) => (
                  <Space>
                    <Tag style={{ borderRadius: 8 }}>{record.oldStatus}</Tag>
                    <RiseOutlined style={{ color: '#62748C', fontSize: 12 }} />
                    <Tag color={record.newStatus === 'critical_fuel_low' ? 'red' : 'green'} style={{ borderRadius: 8, fontWeight: 600 }}>{record.newStatus}</Tag>
                  </Space>
                ),
              },
              { title: 'Reported By', dataIndex: 'changedBy', key: 'changedBy' },
              { title: 'Timestamp', dataIndex: 'timestamp', key: 'timestamp', render: (date: Date) => date?.toLocaleString() || 'N/A' },
            ]}
          />
        </Card>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
        <div style={{ textAlign: 'center', padding: '4px 0' }}>
          <Text style={{ color: '#62748C', fontSize: 10, letterSpacing: 1 }}>
            SADC RENEWBRIDGE • MINISTRY OF ENERGY & POWER DEVELOPMENT • DATA COMPLIANCE READY
          </Text>
        </div>
      </Space>
    </div>
  );
}
