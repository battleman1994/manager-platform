import { Card, Row, Col, Statistic } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  PlusOutlined,
  FileOutlined,
} from '@ant-design/icons';
import Layout from '@/components/Layout';

const stats = [
  { title: '用户总数', value: 1286, icon: <UserOutlined />, color: '#1677ff' },
  { title: '活跃用户', value: 968, icon: <TeamOutlined />, color: '#52c41a' },
  { title: '本月新增', value: 56, icon: <PlusOutlined />, color: '#fa8c16' },
  { title: '系统日志', value: 234, icon: <FileOutlined />, color: '#722ed1' },
];

export default function Dashboard() {
  return (
    <Layout>
      <h2 style={{ marginBottom: 24 }}>欢迎来到管理平台</h2>
      <Row gutter={[16, 16]}>
        {stats.map((item) => (
          <Col xs={24} sm={12} lg={6} key={item.title}>
            <Card>
              <Statistic
                title={item.title}
                value={item.value}
                prefix={
                  <span
                    style={{
                      color: item.color,
                      marginRight: 8,
                    }}
                  >
                    {item.icon}
                  </span>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>
    </Layout>
  );
}
