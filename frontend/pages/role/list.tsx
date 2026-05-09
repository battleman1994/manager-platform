import { useEffect, useState, useCallback } from 'react';
import { Table, Button, Input, Space, Modal, Form, Tag, Popconfirm, message, Tree } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';

interface Role {
  id: number;
  roleName: string;
  roleCode: string;
  description: string;
  status: number;
  permissionIds: number[];
  createTime: string;
}

interface RolePage {
  records: Role[];
  total: number;
  size: number;
  current: number;
}

interface PermissionNode {
  id: number;
  permissionName: string;
  permissionCode: string;
  parentId: number;
  children: PermissionNode[] | null;
}

export default function RoleList() {
  const [data, setData] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [permTree, setPermTree] = useState<PermissionNode[]>([]);
  const [checkedPerms, setCheckedPerms] = useState<number[]>([]);
  const [form] = Form.useForm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<RolePage>(`/roles?page=${page}&size=10&keyword=${keyword}`);
      setData(result.records);
      setTotal(result.total);
    } catch {
      message.error('获取角色列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  const fetchPermTree = async () => {
    try {
      const tree = await api.get<PermissionNode[]>('/permissions/tree');
      setPermTree(tree);
    } catch {
      message.error('获取权限树失败');
    }
  };

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async () => {
    setEditingRole(null);
    form.resetFields();
    form.setFieldsValue({ status: 1 });
    setCheckedPerms([]);
    await fetchPermTree();
    setModalOpen(true);
  };

  const handleEdit = async (record: Role) => {
    setEditingRole(record);
    form.setFieldsValue(record);
    try {
      const full = await api.get<Role>(`/roles/${record.id}`);
      setCheckedPerms(full.permissionIds || []);
    } catch {
      setCheckedPerms([]);
    }
    await fetchPermTree();
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.del(`/roles/${id}`);
      message.success('删除成功');
      fetchData();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const body = { ...values, permissionIds: checkedPerms };
      if (editingRole) {
        await api.put(`/roles/${editingRole.id}`, body);
        message.success('更新成功');
      } else {
        await api.post('/roles', body);
        message.success('新增成功');
      }
      setModalOpen(false);
      fetchData();
    } catch { /* validation or API error */ }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '角色名称', dataIndex: 'roleName' },
    { title: '角色编码', dataIndex: 'roleCode' },
    { title: '描述', dataIndex: 'description' },
    { title: '状态', dataIndex: 'status', render: (s: number) => s === 1 ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag> },
    { title: '创建时间', dataIndex: 'createTime', render: (t: string) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-' },
    {
      title: '操作', render: (_: unknown, record: Role) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const treeData = permTree.map((node) => ({
    key: node.id,
    title: `${node.permissionName} (${node.permissionCode})`,
    children: node.children ? node.children.map(c => ({
      key: c.id,
      title: `${c.permissionName} (${c.permissionCode})`,
      children: c.children ? c.children.map(gc => ({
        key: gc.id,
        title: `${gc.permissionName} (${gc.permissionCode})`,
      })) : undefined,
    })) : undefined,
  }));

  return (
    <Layout>
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <Input.Search placeholder="搜索角色" onSearch={(v) => { setKeyword(v); setPage(1); }} style={{ width: 300 }} allowClear />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增角色</Button>
      </Space>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, showSizeChanger: false, showTotal: (t) => `共 ${t} 条`, onChange: (p) => setPage(p) }}
      />
      <Modal title={editingRole ? '编辑角色' : '新增角色'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} destroyOnClose width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="roleName" label="角色名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="roleCode" label="角色编码" rules={[{ required: true }]}><Input disabled={!!editingRole} /></Form.Item>
          <Form.Item name="description" label="描述"><Input /></Form.Item>
          <Form.Item name="status" label="状态"><Input min={0} max={1} placeholder="1=启用, 0=禁用" /></Form.Item>
          <Form.Item label="权限分配">
            {treeData.length > 0 ? (
              <Tree checkable defaultExpandAll checkedKeys={checkedPerms} onCheck={(keys) => setCheckedPerms(keys as number[])} treeData={treeData} />
            ) : <span>加载中...</span>}
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
