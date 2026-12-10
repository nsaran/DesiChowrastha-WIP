import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Table, Button, Select, Tag, Space, message } from 'antd';
import moment from 'moment';
import { useParams } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { AuthContext } from '../../../utils/AuthProvider';
import { protectedApi, publicApi, errorMessage } from '../../../utils/api';

const STATUS_COLORS = { pending: 'orange', preparing: 'blue', ready: 'cyan', completed: 'green', cancelled: 'default' };
// Mirrors the server's allowed transitions. The server is still the source of truth.
const NEXT_STATUS = { pending: 'preparing', preparing: 'ready', ready: 'completed' };

const OrdersPage = () => {
    const { restaurantId } = useParams();
    const { role } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [status, setStatus] = useState(undefined);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await protectedApi.get('/api/orders', { params: { location: restaurantId, status } });
            setOrders(res.data);
        } catch (err) {
            message.error(errorMessage(err, 'Could not load orders'));
        } finally {
            setLoading(false);
        }
    }, [restaurantId, status]);

    useEffect(() => {
        load();
    }, [load]);

    const setOrderStatus = async (id, next) => {
        try {
            await protectedApi.put(`/api/orders/${id}/status`, { status: next });
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not update order'));
        }
    };

    // Simulates a customer ordering from the tablet menu, so you have a fresh order to work with.
    const createTestOrder = async () => {
        try {
            const menu = (await publicApi.get('/api/menu', { params: { location: restaurantId } })).data.filter((m) => m.available);
            const pick = menu[Math.floor(Math.random() * menu.length)];
            await publicApi.post('/api/orders', {
                restaurantId,
                customerName: 'Test Customer',
                items: [{ menuItemId: pick.id, qty: 1 + Math.floor(Math.random() * 3) }]
            });
            message.success('Test order created');
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not create test order'));
        }
    };

    const columns = [
        { title: 'Order', dataIndex: 'id' },
        { title: 'Customer', dataIndex: 'customerName' },
        { title: 'Items', dataIndex: 'items', render: (items) => items.map((i) => `${i.qty} x ${i.name}`).join(', ') },
        { title: 'Total', dataIndex: 'total', render: (t) => `$${t.toFixed(2)}` },
        { title: 'Placed', dataIndex: 'createdAt', render: (d) => moment(d).fromNow() },
        { title: 'Status', dataIndex: 'status', render: (s) => <Tag color={STATUS_COLORS[s]}>{s}</Tag> },
        {
            title: 'Actions',
            render: (_, r) => (
                <Space>
                    {NEXT_STATUS[r.status] && (
                        <Button size="small" type="primary" onClick={() => setOrderStatus(r.id, NEXT_STATUS[r.status])}>
                            Mark {NEXT_STATUS[r.status]}
                        </Button>
                    )}
                    {(r.status === 'pending' || r.status === 'preparing') && (
                        <Button size="small" danger onClick={() => setOrderStatus(r.id, 'cancelled')}>Cancel</Button>
                    )}
                </Space>
            )
        }
    ];

    const crumbs = [
        ...(role === 'owner' ? [{ label: 'Restaurants', to: '/dashboard' }] : []),
        { label: restaurantId, to: `/dashboard/${restaurantId}` },
        { label: 'Orders' }
    ];

    return (
        <PageLayout title="Orders" crumbs={crumbs}>
            <Space style={{ marginBottom: 16 }}>
                <Select
                    allowClear
                    placeholder="All statuses"
                    style={{ width: 180 }}
                    value={status}
                    onChange={setStatus}
                    options={Object.keys(STATUS_COLORS).map((s) => ({ value: s, label: s }))}
                />
                <Button onClick={load}>Refresh</Button>
                <Button onClick={createTestOrder}>Create test order</Button>
            </Space>
            <Table rowKey="id" loading={loading} dataSource={orders} columns={columns} pagination={{ pageSize: 10 }} />
        </PageLayout>
    );
};

export default OrdersPage;
