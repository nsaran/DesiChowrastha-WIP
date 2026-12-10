import React, { useCallback, useEffect, useState } from 'react';
import { Card, Row, Col, Button, Modal, Form, Input, message, Space, Popconfirm } from 'antd';
import { Link } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { protectedApi, errorMessage } from '../../../utils/api';

/** Owner home: list restaurants and add a new one. */
const AdminDashboard = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [form] = Form.useForm();

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await protectedApi.get('/api/restaurants');
            setRestaurants(res.data);
        } catch (err) {
            message.error(errorMessage(err, 'Could not load restaurants'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const create = async (values) => {
        try {
            await protectedApi.post('/api/restaurants', { ...values, id: values.id.toUpperCase() });
            message.success('Restaurant added');
            setOpen(false);
            form.resetFields();
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not add restaurant'));
        }
    };

    const resetData = async () => {
        try {
            await protectedApi.post('/api/dev/reset');
            message.success('Playground data reset');
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Reset failed'));
        }
    };

    return (
        <PageLayout title="Restaurants">
            <Space style={{ marginBottom: 16 }}>
                <Button type="primary" onClick={() => setOpen(true)}>Add restaurant</Button>
                <Popconfirm title="Reset all playground data to the starting set?" onConfirm={resetData}>
                    <Button danger>Reset playground data</Button>
                </Popconfirm>
            </Space>
            <Row gutter={[16, 16]}>
                {restaurants.map((r) => (
                    <Col key={r.id} xs={24} md={12} lg={8}>
                        <Card loading={loading} title={r.name} extra={<Link to={`/dashboard/${r.id}`}>Open</Link>}>
                            {r.city} - {r.address}
                            <div style={{ color: '#888' }}>ID: {r.id}</div>
                        </Card>
                    </Col>
                ))}
            </Row>
            <Modal title="Add restaurant" open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()} destroyOnClose>
                <Form form={form} layout="vertical" onFinish={create}>
                    <Form.Item name="id" label="ID (A-Z, 0-9, _ or -)" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="city" label="City"><Input /></Form.Item>
                    <Form.Item name="address" label="Address"><Input /></Form.Item>
                </Form>
            </Modal>
        </PageLayout>
    );
};

export default AdminDashboard;
