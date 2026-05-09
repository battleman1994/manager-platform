import { useEffect, useState, useCallback } from 'react';
import {
  Table, Button, Input, Space, Modal, Form, Tag, Popconfirm, message, Select,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';

interface ScheduleTask {
  id: number;
  taskName: string;
  taskClass: string;
  cronExpression: string;
  params: string;
  description: string;
  status: number;
  createTime: string;
}

interface TaskPage {
  records: ScheduleTask[];
  total: number;
  size: number;
  current: number;
}

const STATUS_MAP: Record<number, { color: string; label: string }> = {
  1: { color: 'green', label: '运行中' },
  0: { color: 'red', label: '已暂停' },
};

export default function ScheduleTaskList() {
  const [data, setData] = useState<ScheduleTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ScheduleTask | null>(null);
  const [form] = Form.useForm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<TaskPage>(
        `/schedule-tasks?page=${page}&size=10&keyword=${keyword}`
      );
      setData(result.records);
      setTotal(result.total);
    } catch {
      message.error('获取定时任务列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = () => {
    setEditingTask(null);
    form.resetFields();
    form.setFieldsValue({ status: 1 });
    setModalOpen(true);
  };

  const handleEdit = (record: ScheduleTask) => {
    setEditingTask(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.del(`/schedule-tasks/${id}`);
      message.success('删除成功');
      fetchData();
    } catch {
      message.error('删除失败');
    }
  };

  const handleExecute = async (id: number) => {
    try {
      await api.post(`/schedule-tasks/${id}/execute`);
      message.success('任务已触发');
      fetchData();
    } catch {
      message.error('执行失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingTask) {
        await api.put(`/schedule-tasks/${editingTask.id}`, values);
        message.success('更新成功');
      } else {
        await api.post('/schedule-tasks', values);
        message.success('新增成功');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      // validation or API error
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '任务名称', dataIndex: 'taskName' },
    { title: '任务类名', dataIndex: 'taskClass' },
    { title: 'Cron表达式', dataIndex: 'cronExpression' },
    { title: '描述', dataIndex: 'description' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (s: number) => {
        const info = STATUS_MAP[s] || { color: 'default', label: '未知' };
        return <Tag color={info.color}>{info.label}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      render: (t: string) => (t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '操作',
      render: (_: unknown, record: ScheduleTask) => (
        <Space>
          <Button type="link" size="small" icon={<PlayCircleOutlined />} onClick={() => handleExecute(record.id)}>
            执行
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <Input.Search
          placeholder="搜索任务名称或类名"
          onSearch={(v) => { setKeyword(v); setPage(1); }}
          style={{ width: 300 }}
          allowClear
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增任务
        </Button>
      </Space>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p) => setPage(p),
        }}
      />

      <Modal
        title={editingTask ? '编辑任务' : '新增任务'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="taskName" label="任务名称" rules={[{ required: true, message: '请输入任务名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="taskClass" label="任务类名">
            <Input />
          </Form.Item>
          <Form.Item name="cronExpression" label="Cron表达式">
            <Input placeholder="0 0 * * * ?" />
          </Form.Item>
          <Form.Item name="params" label="参数">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[
              { value: 1, label: '运行中' },
              { value: 0, label: '已暂停' },
            ]} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
