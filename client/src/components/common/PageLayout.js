import React, { useContext } from 'react';
import { Layout, Button, Space, Typography, Tag, Breadcrumb } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../utils/AuthProvider';

const { Header, Content } = Layout;

/** Shared page frame: header with user info + logout, optional breadcrumb trail. */
const PageLayout = ({ title, crumbs = [], children }) => {
    const { currentUser, role, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography.Text style={{ color: '#fff', fontSize: 18 }}>DC Playground</Typography.Text>
                <Space>
                    <Tag color="orange">PLAYGROUND DATA</Tag>
                    {currentUser && (
                        <Typography.Text style={{ color: '#fff' }}>
                            {currentUser.name} ({role})
                        </Typography.Text>
                    )}
                    <Button
                        size="small"
                        onClick={() => {
                            logout();
                            navigate('/login');
                        }}
                    >
                        Log out
                    </Button>
                </Space>
            </Header>
            <Content style={{ padding: 24 }}>
                {crumbs.length > 0 && (
                    <Breadcrumb
                        style={{ marginBottom: 16 }}
                        items={crumbs.map((c) => ({ title: c.to ? <Link to={c.to}>{c.label}</Link> : c.label }))}
                    />
                )}
                <Typography.Title level={3}>{title}</Typography.Title>
                {children}
            </Content>
        </Layout>
    );
};

export default PageLayout;
