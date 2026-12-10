import React, { useCallback, useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Tag, Space, Popconfirm, message } from 'antd';
import { useParams } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { protectedApi, errorMessage } from '../../../utils/api';

const InventoryPage = () => {
    const { restaurantId } = useParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [usageFor, setUsageFor] = useState(null);
    const [addForm] = Form.useForm();
    const [usageForm] = Form.useForm();

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await protectedApi.get('/api/inventory', { params: { location: restaurantId } });
            setItems(res.data);
        } catch (err) {
            message.error(errorMessage(err, 'Could not load inventory'));
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        load();
    }, [load]);

    const add = async (values) => {
        try {
            await protectedApi.post('/api/inventory', { ...values, restaurantId });
            message.success('Item added');
            setAdding(false);
            addForm.resetFields();
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not add item'));
        }
    };

    const recordUsage = async ({ amount }) => {
        try {
            await protectedApi.post('/api/inventory/usage', { id: usageFor.id, amount });
            message.success('Usage recorded');
            setUsageFor(null);
            usageForm.resetFields();
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not record usage'));
        }
    };

    const remove = async (id) => {
        try {
            await protectedApi.delete(`/api/inventory/${id}`);
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not delete'));
        }
    };

    const columns = [
        { title: 'Item', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name) },
        { title: 'On hand', render: (_, r) => `${r.quantity} ${r.unit}`, sorter: (a, b) => a.quantity - b.quantity },
        { title: 'Reorder at', render: (_, r) => `${r.reorderLevel} ${r.unit}` },
        { title: 'Stock', render: (_, r) => (r.quantity <= r.reorderLevel ? <Tag color="red">Low</Tag> : <Tag color="green">OK</Tag>) },
        {
            title: 'Actions',
            render: (_, r) => (
                <Space>
                    <Button size="small" onClick={() => setUsageFor(r)}>Record usage</Button>
                    <Popconfirm title="Delete this item?" onConfirm={() => remove(r.id)}>
                        <Button size="small" danger>Delete</Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <PageLayout
            title="Inventory"
            crumbs={[{ label: 'Restaurants', to: '/dashboard' }, { label: restaurantId, to: `/dashboard/${restaurantId}` }, { label: 'Inventory' }]}
        >
            <Button type="primary" style={{ marginBottom: 16 }} onClick={() => setAdding(true)}>Add item</Button>
            <Table rowKey="id" loading={loading} dataSource={items} columns={columns} pagination={false} />

            <Modal title="Add inventory item" open={adding} onCancel={() => setAdding(false)} onOk={() => addForm.submit()} destroyOnClose forceRender>
                <Form form={addForm} layout="vertical" onFinish={add} initialValues={{ reorderLevel: 0, quantity: 0 }}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="unit" label="Unit (kg, L, pcs)" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="reorderLevel" label="Reorder level"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
                </Form>
            </Modal>

            <Modal title={`Record usage - ${usageFor?.name || ''}`} open={!!usageFor} onCancel={() => setUsageFor(null)} onOk={() => usageForm.submit()} destroyOnClose forceRender>
                <Form form={usageForm} layout="vertical" onFinish={recordUsage}>
                    <Form.Item name="amount" label={`Amount used (${usageFor?.unit || ''})`} rules={[{ required: true }]}>
                        <InputNumber min={0.001} style={{ width: '100%' }} />
                    </Form.Item>
                </Form>
            </Modal>
        </PageLayout>
    );
};

export default InventoryPage;
