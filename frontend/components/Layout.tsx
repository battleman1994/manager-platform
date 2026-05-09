import { useRouter } from 'next/router';
import { Layout as AntLayout, Menu, Button, theme } from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  SafetyOutlined,
  KeyOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import React from 'react';

const { Header, Sider, Content } = AntLayout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/user/list', icon: <TeamOutlined />, label: '用户管理' },
  { key: '/role/list', icon: <SafetyOutlined />, label: '角色管理' },
  { key: '/permission/list', icon: <KeyOutlined />, label: '权限管理' },
  { key: '/schedule/list', icon: <ClockCircleOutlined />, label: '定时任务' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token: themeToken } = theme.useToken();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.replace('/login');
  };

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        breakpoint="lg"
        style={{ background: themeToken.colorBgContainer }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 'bold',
            color: themeToken.colorPrimary,
            borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
          }}
        >
          管理平台
        </div>
        <Menu
          mode="inline"
          selectedKeys={[router.pathname]}
          items={menuItems}
          onClick={({ key }) => router.push(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            background: themeToken.colorBgContainer,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 24px',
            borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 500 }}>管理平台</div>
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            退出登录
          </Button>
        </Header>
        <Content style={{ margin: 24 }}>{children}</Content>
      </AntLayout>
    </AntLayout>
  );
}
