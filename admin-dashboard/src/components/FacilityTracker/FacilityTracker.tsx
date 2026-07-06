import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Space,
  Tag,
  Typography,
  Row,
  Col,
  Statistic,
  App,
  Divider,
} from 'antd';
import {
  EnvironmentOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  FieldTimeOutlined,
} from '@ant-design/icons';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { firestoreService } from '../../services/firestoreService';
import {
  CriticalFacility,
  BackupStatus,
  BACKUP_STATUS_LABELS,
  BACKUP_STATUS_COLORS,
  BACKUP_STATUSES,
  FACILITY_TYPES,
} from '../../types';
import { mockFacilities } from '../../mockData';

const { Title, Text } = Typography;

export default function FacilityTracker() {
  const [facilities, setFacilities] = useState<CriticalFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<CriticalFacility | null>(null);

  const [form] = Form.useForm();
  const [statusForm] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'facilities'),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          ...doc.data(),
          facilityId: doc.id,
        })) as CriticalFacility[];
        setFacilities(data);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore subscription error:', error);
        setFacilities(mockFacilities);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const criticalCount = facilities.filter(
    (f) => f.backupStatus === 'critical_fuel_low'
  ).length;

  const handleAdd = () => {
    setSelectedFacility(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleStatusUpdate = (facility: CriticalFacility) => {
    setSelectedFacility(facility);
    statusForm.setFieldsValue({
      backupStatus: facility.backupStatus,
      fuelLevel: facility.fuelLevel,
      batteryLevel: facility.batteryLevel,
    });
    setStatusModalOpen(true);
  };

  const handleSubmitStatus = async () => {
    try {
      const values = await statusForm.validateFields();
      if (selectedFacility?.facilityId) {
        await firestoreService.updateFacilityStatus(
          selectedFacility.facilityId,
          values.backupStatus,
          'admin',
          values.fuelLevel,
          values.batteryLevel
        );
        message.success('Status updated');
        setStatusModalOpen(false);
      }
    } catch (err: any) {
      if (err.errorFields) return;
      message.error(err.message);
    }
  };

  const handleSubmitFacility = async () => {
    try {
      const values = await form.validateFields();
      await firestoreService.addFacility(values as CriticalFacility);
      message.success('Facility added');
      setModalOpen(false);
      form.resetFields();
    } catch (err: any) {
      if (err.errorFields) return;
      message.error(err.message);
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag>{type}</Tag>,
      filters: FACILITY_TYPES.map((t) => ({ text: t, value: t })),
      onFilter: (value: any, record: any) => record.type === value,
    },
    {
      title: 'Status',
      dataIndex: 'backupStatus',
      key: 'backupStatus',
      render: (status: BackupStatus) => (
        <Tag color={BACKUP_STATUS_COLORS[status]}>
          {BACKUP_STATUS_LABELS[status]}
        </Tag>
      ),
      filters: BACKUP_STATUSES.map((s) => ({
        text: BACKUP_STATUS_LABELS[s],
        value: s,
      })),
      onFilter: (value: any, record: any) => record.backupStatus === value,
    },
    {
      title: 'Fuel',
      dataIndex: 'fuelLevel',
      key: 'fuelLevel',
      render: (v: number) =>
        v != null ? (
          <span style={{ color: v < 25 ? '#E74C3C' : '#00A86B' }}>{v}%</span>
        ) : (
          'N/A'
        ),
    },
    {
      title: 'Battery',
      dataIndex: 'batteryLevel',
      key: 'batteryLevel',
      render: (v: number) =>
        v != null ? <span>{v}%</span> : 'N/A',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: CriticalFacility) => (
        <Button
          type="primary"
          size="small"
          onClick={() => handleStatusUpdate(record)}
        >
          Update Status
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <EnvironmentOutlined
              style={{ fontSize: 24, color: '#00D4AA' }}
            />
            <div>
              <Title level={4} style={{ margin: 0, color: '#FFFFFF' }}>
                Critical Facilities Tracker
              </Title>
              <p style={{ margin: '4px 0 0', color: '#62748C', fontSize: 12 }}>
                Hospitals, clinics, schools, and water pumps
              </p>
            </div>
          </div>
          <Button type="primary" icon={<EnvironmentOutlined />} onClick={handleAdd}>
            Add Facility
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          <Col span={6}>
            <Card className="glass-panel">
              <Statistic
                title="Total"
                value={facilities.length}
                prefix={<EnvironmentOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="glass-panel">
              <Statistic
                title="Critical"
                value={criticalCount}
                valueStyle={{ color: criticalCount > 0 ? '#E74C3C' : undefined }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="glass-panel">
              <Statistic
                title="Grid Up"
                value={facilities.filter((f) => f.backupStatus === 'grid_up').length}
                valueStyle={{ color: '#00A86B' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="glass-panel">
              <Statistic
                title="On Generator"
                value={facilities.filter((f) => f.backupStatus === 'on_generator').length}
                valueStyle={{ color: '#FF8C00' }}
                prefix={<FieldTimeOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Card className="glass-panel">
          <Table
            dataSource={facilities as any[]}
            columns={columns}
            rowKey="facilityId"
            loading={loading}
          />
        </Card>
      </Space>

      <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
      <div style={{ textAlign: 'center', padding: '4px 0' }}>
        <Text style={{ color: '#62748C', fontSize: 10, letterSpacing: 1 }}>
          SADC RENEWBRIDGE • CRITICAL INFRASTRUCTURE TRACKER
        </Text>
      </div>

      <Modal
        title="Add Facility"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmitFacility}
        width={520}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Facility Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select>
              {FACILITY_TYPES.map((t) => (
                <Select.Option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item
              name={['location', 'latitude']}
              label="Latitude"
              rules={[{ required: true }]}
            >
              <InputNumber step={0.0001} style={{ width: 180 }} />
            </Form.Item>
            <Form.Item
              name={['location', 'longitude']}
              label="Longitude"
              rules={[{ required: true }]}
            >
              <InputNumber step={0.0001} style={{ width: 180 }} />
            </Form.Item>
          </Space>
          <Form.Item name="address" label="Address">
            <Input placeholder="Street, City, Country" />
          </Form.Item>
          <Form.Item name="contactPhone" label="Contact Phone">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Update Status: ${selectedFacility?.name || ''}`}
        open={statusModalOpen}
        onCancel={() => setStatusModalOpen(false)}
        onOk={handleSubmitStatus}
        okText="Update Status"
      >
        <Form form={statusForm} layout="vertical">
          <Form.Item
            name="backupStatus"
            label="Backup Power Status"
            rules={[{ required: true }]}
          >
            <Select>
              {BACKUP_STATUSES.map((s) => (
                <Select.Option key={s} value={s}>
                  {BACKUP_STATUS_LABELS[s]}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="fuelLevel" label="Fuel Level (%)">
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="batteryLevel" label="Battery Level (%)">
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
