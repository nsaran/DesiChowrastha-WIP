import React, { useContext, useState } from 'react';
import { Card, Form, Input, Button, Alert, Space, Typography, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../utils/AuthProvider';
import { errorMessage } from '../../../utils/api';

// Every playground account uses this password.
const PASSWORD = 'playground';
const DEMO_ACCOUNTS = [
    { label: 'Owner', email: 'owner@playground.dev' },
    { label: 'Manager (Downtown)', email: 'manager.downtown@playground.dev' },
    { label: 'Chef (Downtown)', email: 'chef.downtown@playground.dev' },
    { label: 'Manager (Uptown)', email: 'manager.uptown@playground.dev' }
];

const AdminLogin = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const submit = async ({ email, password }) => {
        setBusy(true);
        setError(null);
        try {
            const user = await login(email, password);
            navigate(user.role === 'owner' ? '/dashboard' : `/dashboard/${user.restaurantId}`);
        } catch (err) {
            setError(errorMessage(err, 'Login failed'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '10vh' }}>
            <Card title="DC Playground - Log in" style={{ width: 420 }}>
                {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}
                <Form layout="vertical" onFinish={submit} initialValues={{ password: PASSWORD }}>
                    <Form.Item name="email" label="Email" rules={[{ required: true }]}>
                        <Input autoComplete="username" />
                    </Form.Item>
                    <Form.Item name="password" label="Password" rules={[{ required: true }]}>
                        <Input.Password autoComplete="current-password" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block loading={busy}>Log in</Button>
                </Form>
                <Divider>Demo accounts (password: {PASSWORD})</Divider>
                <Space direction="vertical" style={{ width: '100%' }}>
                    {DEMO_ACCOUNTS.map((a) => (
                        <Button key={a.email} block disabled={busy} onClick={() => submit({ email: a.email, password: PASSWORD })}>
                            {a.label}
                        </Button>
                    ))}
                </Space>
                <Typography.Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
                    All data here is fake and can be reset at any time.
                </Typography.Paragraph>
            </Card>
        </div>
    );
};

export default AdminLogin;
