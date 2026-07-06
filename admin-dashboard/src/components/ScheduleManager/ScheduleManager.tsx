import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  TimePicker,
  InputNumber,
  Space,
  Tag,
  Typography,
  App,
  Divider,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ThunderboltOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { firestoreService } from '../../services/firestoreService';
import { UTILITIES } from '../../types';

const { Title, Text } = Typography;

export default function ScheduleManager() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();

  useEffect(() => {
    const unsubscribe = firestoreService.subscribeToCollection<any>(
      'loadsheddingSchedules',
      (data) => {
        setSchedules(data);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleAdd = () => {
    setEditingSchedule(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingSchedule(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date),
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await firestoreService.deleteDocument('loadsheddingSchedules', id);
      message.success('Schedule deleted');
    } catch (err: any) {
      message.error(err.message);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        utility: values.utility,
        areaCode: values.areaCode,
        date: values.date.toDate(),
        startTime: values.startTime.format('HH:mm'),
        endTime: values.endTime.format('HH:mm'),
        stage: values.stage || 1,
      };

      if (editingSchedule) {
        await firestoreService.updateSchedule(editingSchedule.id, data as any);
        message.success('Schedule updated');
      } else {
        await firestoreService.addSchedule(data as any);
        message.success('Schedule added');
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
      title: 'Utility',
      dataIndex: 'utility',
      key: 'utility',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Area',
      dataIndex: 'areaCode',
      key: 'areaCode',
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: Date) => dayjs(date).format('MMM D, YYYY'),
      sorter: (a: any, b: any) => a.date - b.date,
    },
    {
      title: 'Time',
      key: 'time',
      render: (_: any, record: any) => `${record.startTime} - ${record.endTime}`,
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage: number) => (
        <Tag color={stage <= 2 ? 'green' : 'orange'}>{stage}</Tag>
      ),
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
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
      <Space
        direction="vertical"
        size="large"
        style={{ width: '100%' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <Space size={12}>
            <ThunderboltOutlined style={{ fontSize: 28, color: '#FFD54F' }} />
            <div>
              <Title level={3} style={{ margin: 0, fontFamily: 'Outfit' }}>
                Schedule Management
              </Title>
              <Text style={{ color: '#94A3B8' }}>
                Manage load-shedding schedules for utilities across SADC
              </Text>
            </div>
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} style={{ height: 40, borderRadius: 12, fontWeight: 500 }}>
            Add Schedule
          </Button>
        </div>

        <Card className="glass-panel" bordered={false}>
          <Table
            dataSource={schedules}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 20 }}
            className="glass-card"
          />
        </Card>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.04)', margin: '8px 0' }} />
        <div style={{ textAlign: 'center', padding: '4px 0' }}>
          <Text style={{ color: '#62748C', fontSize: 10, letterSpacing: 1 }}>
            SADC RENEWBRIDGE • LOAD-SHEDDING SCHEDULE MANAGEMENT
          </Text>
        </div>
      </Space>

      <Modal
        title={editingSchedule ? 'Edit Schedule' : 'Add Schedule'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        okText={editingSchedule ? 'Update' : 'Add'}
        width={520}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="utility"
            label="Utility"
            rules={[{ required: true }]}
          >
            <Select>
              {UTILITIES.map((u) => (
                <Select.Option key={u} value={u}>
                  {u}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="areaCode"
            label="Area Code"
            rules={[{ required: true }]}
          >
            <Input placeholder="e.g. Harare-Avondale" />
          </Form.Item>
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item
              name="startTime"
              label="Start Time"
              rules={[{ required: true }]}
            >
              <TimePicker format="HH:mm" />
            </Form.Item>
            <Form.Item
              name="endTime"
              label="End Time"
              rules={[{ required: true }]}
            >
              <TimePicker format="HH:mm" />
            </Form.Item>
            <Form.Item
              name="stage"
              label="Stage"
              initialValue={1}
            >
              <InputNumber min={1} max={8} />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
