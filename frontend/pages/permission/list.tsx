import { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Modal, Form, Select, InputNumber, Tag, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';

interface Permission {
  id: number;
  permissionName: string;
  permissionCode: string;
  parentId: number;
  type: string;
  path: string;
  icon: string;
  sortOrder: number;
  status: number;
  createTime: string;
  children?: Permission[] | null;
}

const TYPE_OPTIONS = [
  { value: 'menu', label: '菜单' },
  { value: 'button', label: '按钮' },
  { value: 'api', label: 'API' },
];

function flattenTree(nodes: Permission[]): Permission[] {
  const result: Permission[] = [];
  function walk(list: Permission[]) {
    for (const n of list) {
      const { children, ...rest } = n;
      result.push(rest as Permission);
      if (children && children.length > 0) walk(children);
    }
  }
  walk(nodes);
  return result;
}

export default function PermissionList() {
  const [data, setData] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState<Permission | null>(null);
  const [parentOptions, setParentOptions] = useState<{ value: number; label: string }[]>([]);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const tree = await api.get<Permission[]>('/permissions/tree');
      const flat = flattenTree(tree);
      setData(flat);
      setParentOptions([
        { value: 0, label: '顶级' },
        ...tree.map(p => ({ value: p.id, label: `${p.permissionName} (${p.permissionCode})` })),
      ]);
    } catch {
      message.error('获取权限列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = () => {
    setEditingPerm(null);
    form.resetFields();
    form.setFieldsValue({ parentId: 0, type: 'menu', sortOrder: 0, status: 1 });
    setModalOpen(true);
  };

  const handleEdit = (record: Permission) => {
    setEditingPerm(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.del(`/permissions/${id}`);
      message.success('删除成功');
      fetchData();
    } catch { message.error('删除失败'); }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingPerm) {
        await api.put(`/permissions/${editingPerm.id}`, values);
        message.success('更新成功');
      } else {
        await api.post('/permissions', values);
        message.success('新增成功');
      }
      setModalOpen(false);
      fetchData();
    } catch { /* validation or API error */ }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '权限名称', dataIndex: 'permissionName' },
    { title: '权限编码', dataIndex: 'permissionCode' },
    { title: '父级ID', dataIndex: 'parentId' },
    { title: '类型', dataIndex: 'type', render: (t: string) => <Tag>{t}</Tag> },
    { title: '路径', dataIndex: 'path' },
    { title: '排序', dataIndex: 'sortOrder' },
    { title: '状态', dataIndex: 'status', render: (s: number) => s === 1 ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag> },
    { title: '创建时间', dataIndex: 'createTime', render: (t: string) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    {
      title: '操作', render: (_: unknown, record: Permission) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <div />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增权限</Button>
      </Space>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} />
      <Modal title={editingPerm ? '编辑权限' : '新增权限'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="permissionName" label="权限名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="permissionCode" label="权限编码" rules={[{ required: true }]}><Input disabled={!!editingPerm} /></Form.Item>
          <Form.Item name="parentId" label="父级权限"><Select options={parentOptions} /></Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}><Select options={TYPE_OPTIONS} /></Form.Item>
          <Form.Item name="path" label="路径"><Input /></Form.Item>
          <Form.Item name="icon" label="图标"><Input /></Form.Item>
          <Form.Item name="sortOrder" label="排序"><InputNumber min={0} /></Form.Item>
          <Form.Item name="status" label="状态"><Input min={0} max={1} placeholder="1=启用, 0=禁用" /></Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
