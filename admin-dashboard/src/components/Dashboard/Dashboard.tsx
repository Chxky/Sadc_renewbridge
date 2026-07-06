import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Space, Spin, Table, Tag, Divider } from 'antd';
import {
  TeamOutlined,
  ThunderboltOutlined,
  ShopOutlined,
  WarningOutlined,
  EnvironmentOutlined,
  SafetyCertificateOutlined,
  BankOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from 'recharts';
import { DashboardStats, BACKUP_STATUS_LABELS, CriticalFacility } from '../../types';
import { mockFacilities, mockStats } from '../../mockData';

const { Title, Text } = Typography;

const SADC_COLORS = {
  grid_up: '#00FF88',
  on_generator: '#FFD54F',
  on_battery: '#00E5FF',
  critical: '#FF5252',
  unknown: '#78909C',
};

const ZIM_FLAG = [0.15, 0.25, 0.35, 0.55, 0.7, 0.85, 1];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [facilities, setFacilities] = useState<CriticalFacility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setStats(mockStats);
    setFacilities(mockFacilities);
    setLoading(false);
  };

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!stats) return <div>Failed to load dashboard</div>;

  const statusData = Object.entries(BACKUP_STATUS_LABELS).map(([key, label]) => {
    let color = SADC_COLORS.unknown;
    if (key === 'grid_up') color = SADC_COLORS.grid_up;
    if (key === 'on_generator') color = SADC_COLORS.on_generator;
    if (key === 'on_battery') color = SADC_COLORS.on_battery;
    if (key === 'critical_fuel_low') color = SADC_COLORS.critical;
    return { name: label, value: facilities.filter((f) => f.backupStatus === key).length, color };
  });

  const typeData = ['hospital', 'clinic', 'school', 'waterpump'].map((type) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: facilities.filter((f) => f.type === type).length,
  }));

  const recentCritical = facilities.filter((f) => f.backupStatus === 'critical_fuel_low').slice(0, 5);

  const weeklyTrend = [
    { day: 'Mon', incidents: 3, resolved: 2 },
    { day: 'Tue', incidents: 5, resolved: 4 },
    { day: 'Wed', incidents: 2, resolved: 2 },
    { day: 'Thu', incidents: 7, resolved: 5 },
    { day: 'Fri', incidents: 4, resolved: 3 },
    { day: 'Sat', incidents: 1, resolved: 1 },
    { day: 'Sun', incidents: 2, resolved: 1 },
  ];

  const coverageData = [
    { name: 'Harare', facilities: 45, green: 78 },
    { name: 'Bulawayo', facilities: 28, green: 65 },
    { name: 'Mutare', facilities: 18, green: 52 },
    { name: 'Masvingo', facilities: 15, green: 48 },
    { name: 'Gweru', facilities: 12, green: 55 },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <Space align="center" size={12}>
              <SafetyCertificateOutlined style={{ fontSize: 32, color: '#FFB300', filter: 'drop-shadow(0 0 12px rgba(255, 179, 0, 0.4))' }} />
              <div>
                <Title level={2} style={{ margin: 0, fontFamily: 'Outfit', fontSize: 28, letterSpacing: 0.5 }}>
                  <span className="glow-green">Regional</span>{' '}
                  <span className="glow-gold">Energy Resilience</span>
                </Title>
                <Text style={{ color: '#94A3B8', fontSize: 14 }}>
                  Republic of Zimbabwe • Ministry of Energy & Power Development • SADC Region
                </Text>
              </div>
            </Space>
          </div>
          <div className="government-badge">
            <BankOutlined />
            OFFICIAL DASHBOARD
          </div>
        </div>

        <Row gutter={[20, 20]}>
          <Col xs={12} sm={6}>
            <Card className="glass-card" bordered={false}>
              <Statistic
                title={<span style={{ color: '#94A3B8', letterSpacing: 0.5 }}>TOTAL FACILITIES</span>}
                value={stats.totalFacilities}
                prefix={<EnvironmentOutlined style={{ color: '#00E5FF', fontSize: 20 }} />}
                valueStyle={{ color: '#F1F5F9', fontWeight: 800, fontSize: 32 }}
              />
              <div style={{ marginTop: 8, height: 3, background: 'linear-gradient(90deg, #00E5FF, #00FF88)', borderRadius: 2, width: '60%' }} />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="glass-card" bordered={false}>
              <Statistic
                title={<span style={{ color: '#94A3B8', letterSpacing: 0.5 }}>CRITICAL</span>}
                value={stats.criticalFacilities}
                prefix={<WarningOutlined style={{ color: '#FF5252', fontSize: 20 }} />}
                valueStyle={{ color: stats.criticalFacilities > 0 ? '#FF5252' : '#F1F5F9', fontWeight: 800, fontSize: 32 }}
              />
              <div style={{ marginTop: 8, height: 3, background: 'linear-gradient(90deg, #FF5252, #FF8A80)', borderRadius: 2, width: stats.criticalFacilities > 0 ? '80%' : '20%' }} />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="glass-card" bordered={false}>
              <Statistic
                title={<span style={{ color: '#94A3B8', letterSpacing: 0.5 }}>SOLAR INSTALLERS</span>}
                value={stats.totalInstallers}
                prefix={<ShopOutlined style={{ color: '#00FF88', fontSize: 20 }} />}
                valueStyle={{ color: '#F1F5F9', fontWeight: 800, fontSize: 32 }}
                suffix={<span style={{ fontSize: 14, color: '#00FF88', fontWeight: 600, marginLeft: 4 }}>{stats.verifiedInstallers} verified</span>}
              />
              <div style={{ marginTop: 8, height: 3, background: 'linear-gradient(90deg, #00FF88, #00E5FF)', borderRadius: 2, width: '70%' }} />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card className="glass-card" bordered={false}>
              <Statistic
                title={<span style={{ color: '#94A3B8', letterSpacing: 0.5 }}>ACTIVE ALERTS</span>}
                value={stats.activeAlerts}
                prefix={<ThunderboltOutlined style={{ color: '#FFD54F', fontSize: 20 }} />}
                valueStyle={{ color: stats.activeAlerts > 0 ? '#FFD54F' : '#F1F5F9', fontWeight: 800, fontSize: 32 }}
              />
              <div style={{ marginTop: 8, height: 3, background: 'linear-gradient(90deg, #FFD54F, #FFB300)', borderRadius: 2, width: stats.activeAlerts > 0 ? '50%' : '20%' }} />
            </Card>
          </Col>
        </Row>

        <Row gutter={[20, 20]}>
          <Col xs={24} md={8}>
            <Card
              title={<span style={{ color: '#E2E8F0' }}>Facility Backup Status</span>}
              className="glass-panel"
              bordered={false}
              headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%" cy="50%"
                    innerRadius={65} outerRadius={90}
                    paddingAngle={5} dataKey="value" stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
                {statusData.filter(d => d.value > 0).map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: d.color, boxShadow: `0 0 8px ${d.color}40` }} />
                    <Text style={{ color: '#94A3B8', fontSize: 12 }}>{d.name} ({d.value})</Text>
                  </div>
                ))}
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card
              title={<span style={{ color: '#E2E8F0' }}>Facilities by Type</span>}
              className="glass-panel"
              bordered={false}
              headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={typeData} margin={{ top: 20, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={44}>
                    {typeData.map((_, i) => (
                      <Cell key={i} fill={['#00FF88', '#00E5FF', '#FFD54F', '#FF8A80'][i % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card
              title={<span style={{ color: '#E2E8F0' }}>Weekly Incident Trend</span>}
              className="glass-panel"
              bordered={false}
              headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5252" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF5252" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00FF88" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00FF88" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="day" stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Area type="monotone" dataKey="incidents" stroke="#FF5252" strokeWidth={2} fillOpacity={1} fill="url(#colorIncidents)" />
                  <Area type="monotone" dataKey="resolved" stroke="#00FF88" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        <Row gutter={[20, 20]}>
          <Col xs={24} md={16}>
            <Card
              title={<span style={{ color: '#E2E8F0' }}>Regional Coverage — Solar Energy Adoption</span>}
              className="glass-panel"
              bordered={false}
              headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={coverageData} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                  <XAxis type="number" stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="name" stroke="#94A3B8" tickLine={false} axisLine={false} fontSize={13} width={80} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(11, 15, 25, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Bar dataKey="green" radius={[0, 8, 8, 0]} maxBarSize={28}>
                    {coverageData.map((_, i) => (
                      <Cell key={i} fill={['#00FF88', '#00E5FF', '#FFD54F', '#FF8A80', '#4DD0E1'][i % 5]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card
              title={<span style={{ color: '#E2E8F0' }}>Quick Stats</span>}
              className="glass-panel"
              bordered={false}
              headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(0,255,136,0.04)', borderRadius: 12, border: '1px solid rgba(0,255,136,0.08)' }}>
                  <Space><TeamOutlined style={{ color: '#00FF88' }} /><Text style={{ color: '#94A3B8' }}>Total Users</Text></Space>
                  <Text style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 20 }}>{stats.totalUsers}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(0,229,255,0.04)', borderRadius: 12, border: '1px solid rgba(0,229,255,0.08)' }}>
                  <Space><EnvironmentOutlined style={{ color: '#00E5FF' }} /><Text style={{ color: '#94A3B8' }}>Grid-Up Facilities</Text></Space>
                  <Text style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 20 }}>{facilities.filter(f => f.backupStatus === 'grid_up').length}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,213,79,0.04)', borderRadius: 12, border: '1px solid rgba(255,213,79,0.08)' }}>
                  <Space><WarningOutlined style={{ color: '#FFD54F' }} /><Text style={{ color: '#94A3B8' }}>On Generator</Text></Space>
                  <Text style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 20 }}>{facilities.filter(f => f.backupStatus === 'on_generator').length}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,82,82,0.04)', borderRadius: 12, border: '1px solid rgba(255,82,82,0.08)' }}>
                  <Space><RiseOutlined style={{ color: '#FF5252' }} /><Text style={{ color: '#94A3B8' }}>Critical Priority</Text></Space>
                  <Text style={{ color: '#FF5252', fontWeight: 700, fontSize: 20 }}>{stats.criticalFacilities}</Text>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>

        {recentCritical.length > 0 && (
          <Card
            title={
              <Space>
                <WarningOutlined style={{ color: '#FF5252' }} />
                <span style={{ color: '#FF5252', fontFamily: 'Outfit', fontWeight: 600 }}>Critical Facilities Requiring Immediate Attention</span>
                <Tag color="red" style={{ borderRadius: 20, marginLeft: 8 }}>{recentCritical.length} urgent</Tag>
              </Space>
            }
            className="glass-panel"
            bordered={false}
            headStyle={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
          >
            <Table
              dataSource={recentCritical}
              rowKey="facilityId"
              pagination={false}
              columns={[
                { title: 'Facility Name', dataIndex: 'name', key: 'name', render: (v: string) => <Text style={{ fontWeight: 600, color: '#F1F5F9' }}>{v}</Text> },
                { title: 'Type', dataIndex: 'type', key: 'type', render: (v: string) => <Tag style={{ borderRadius: 8, textTransform: 'capitalize' }}>{v}</Tag> },
                {
                  title: 'Status', dataIndex: 'backupStatus', key: 'backupStatus',
                  render: (status: string) => (
                    <Tag color={status === 'critical_fuel_low' ? '#FF5252' : '#00E5FF'} style={{ borderRadius: 12, border: 'none', padding: '4px 14px', fontWeight: 600 }}>
                      {BACKUP_STATUS_LABELS[status as keyof typeof BACKUP_STATUS_LABELS] || status}
                    </Tag>
                  ),
                },
                {
                  title: 'Fuel Level', dataIndex: 'fuelLevel', key: 'fuelLevel',
                  render: (v: number) => (
                    <Space>
                                      <div style={{ width: 50, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${v || 0}%`, height: '100%', background: v < 20 ? '#FF5252' : v < 50 ? '#FFD54F' : '#00FF88', borderRadius: 3, transition: 'width 0.5s' }} />
                      </div>
                      <Text style={{ color: v < 20 ? '#FF5252' : '#F1F5F9', fontWeight: 600, fontSize: 13 }}>{v != null ? `${v}%` : 'N/A'}</Text>
                    </Space>
                  ),
                },
                {
                  title: 'Battery', dataIndex: 'batteryLevel', key: 'batteryLevel',
                  render: (v: number) => (
                    <Space>
                      <div style={{ width: 50, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${v || 0}%`, height: '100%', background: v < 20 ? '#FF5252' : v < 50 ? '#FFD54F' : '#00E5FF', borderRadius: 3, transition: 'width 0.5s' }} />
                      </div>
                      <Text style={{ color: v < 20 ? '#FF5252' : '#F1F5F9', fontWeight: 600, fontSize: 13 }}>{v != null ? `${v}%` : 'N/A'}</Text>
                    </Space>
                  ),
                },
              ]}
            />
          </Card>
        )}

        <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
        <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
          <Text style={{ color: '#94A3B8', fontSize: 11, letterSpacing: 1 }}>
            SADC RENEWBRIDGE — 6TH PILLAR OF THE ZIMBABWE DIGITAL TRUST ECOSYSTEM
          </Text>
          <br />
          <Text style={{ color: '#62748C', fontSize: 10 }}>
            Ministry of Energy & Power Development • Republic of Zimbabwe • Data refreshed in real-time
          </Text>
        </div>
      </Space>
    </div>
  );
}
