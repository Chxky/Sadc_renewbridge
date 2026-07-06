import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Rate,
  Switch,
  Space,
  Tag,
  Typography,
  App,
  Divider,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, ToolOutlined } from '@ant-design/icons';
import { firestoreService } from '../../services/firestoreService';
import { SolarInstaller } from '../../types';

const { Title, Text } = Typography;

const SERVICE_OPTIONS = [
  'Solar Panel Installation',
  'Battery Supply & Installation',
  'Inverter Supply & Installation',
  'Solar Water Heating',
  'Maintenance & Repairs',
  'System Design & Consulting',
  'Financing & Leasing',
  'Hybrid System Integration',
];

type InstallerRow = SolarInstaller & { id: string };

export default function InstallerManager() {
  const [installers, setInstallers] = useState<InstallerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInstaller, setEditingInstaller] = useState<InstallerRow | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    const unsubscribe = firestoreService.subscribeToCollection<InstallerRow>(
      'solarInstallers',
      (data) => {
        setInstallers(data);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleAdd = () => {
    setEditingInstaller(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: InstallerRow) => {
    setEditingInstaller(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await firestoreService.deleteDocument('solarInstallers', id);
      message.success('Installer removed');
    } catch (err: any) {
      message.error(err.message);
    }
  };

  const handleToggleVerified = async (id: string, verified: boolean) => {
    await firestoreService.updateInstaller(id, { verified } as any);
    message.success(verified ? 'Installer verified' : 'Verification removed');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingInstaller) {
        await firestoreService.updateInstaller(editingInstaller.id, values);
        message.success('Installer updated');
      } else {
        await firestoreService.addInstaller(values);
        message.success('Installer added');
      }
      setModalOpen(false);
      form.resetFields();
    } catch (err: any) {
      if (err.errorFields) return;
      message.error(err.message);
    }
  };

  const columns = [
    {
      title: 'Company',
      dataIndex: 'companyName',
      key: 'companyName',
      render: (text: string, record: any) => (
        <Space>
          {text}
          {record.verified && (
            <CheckCircleOutlined style={{ color: '#00A86B' }} />
          )}
        </Space>
      ),
    },
    {
      title: 'Services',
      dataIndex: 'services',
      key: 'services',
      render: (services: string[]) => (
        <Space wrap>
          {services.slice(0, 2).map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
          {services.length > 2 && <Tag>+{services.length - 2}</Tag>}
        </Space>
      ),
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => <Rate disabled value={rating} allowHalf />,
    },
    {
      title: 'Verified',
      dataIndex: 'verified',
      key: 'verified',
      render: (verified: boolean, record: any) => (
        <Switch
          checked={verified}
          onChange={(v) => handleToggleVerified(record.id, v)}
        />
      ),
    },
    {
      title: 'Quotes',
      dataIndex: 'quoteRequests',
      key: 'quoteRequests',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          />
        </Space>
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
          <Space size={12}>
            <ToolOutlined style={{ fontSize: 28, color: '#00E5FF' }} />
            <div>
              <Title level={3} style={{ margin: 0, fontFamily: 'Outfit' }}>
                Installer Management
              </Title>
              <Text style={{ color: '#94A3B8' }}>
                Manage verified solar installers, battery suppliers, and financing partners
              </Text>
            </div>
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add Installer
          </Button>
        </div>

        <Card className="glass-panel" bordered={false}>
          <Table
            dataSource={installers}
            columns={columns}
            rowKey="id"
            loading={loading}
          />
        </Card>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
        <div style={{ textAlign: 'center', padding: '4px 0' }}>
          <Text style={{ color: '#62748C', fontSize: 10, letterSpacing: 1 }}>
            SADC RENEWBRIDGE • SOLAR INSTALLER DIRECTORY MANAGEMENT
          </Text>
        </div>
      </Space>

      <Modal
        title={editingInstaller ? 'Edit Installer' : 'Add Installer'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        okText={editingInstaller ? 'Update' : 'Add'}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="companyName"
            label="Company Name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="services"
            label="Services"
            rules={[{ required: true }]}
          >
            <Select mode="multiple" options={SERVICE_OPTIONS.map((s) => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="website" label="Website">
            <Input />
          </Form.Item>
          <Form.Item
            name="serviceAreas"
            label="Service Areas"
            rules={[{ required: true }]}
          >
            <Select
              mode="tags"
              placeholder="e.g. Harare, Bulawayo, Mutare"
            />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space>
            <Form.Item name="rating" label="Rating" initialValue={0}>
              <Rate allowHalf />
            </Form.Item>
            <Form.Item name="verified" label="Verified" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
