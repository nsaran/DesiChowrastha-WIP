import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Switch, Tag, Space, Popconfirm, message } from 'antd';
import { useParams } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { AuthContext } from '../../../utils/AuthProvider';
import { protectedApi, publicApi, errorMessage } from '../../../utils/api';

const TYPE_COLORS = { veg: 'green', nonveg: 'red', egg: 'gold' };

const MenuPage = () => {
    const { restaurantId } = useParams();
    const { role } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
    const [form] = Form.useForm();

    const load = useCallback(async () => {
        setLoading(true);
        try {
            // The menu endpoint is public, so no token is needed.
            const res = await publicApi.get('/api/menu', { params: { location: restaurantId } });
            setItems(res.data);
        } catch (err) {
            message.error(errorMessage(err, 'Could not load menu'));
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        load();
    }, [load]);

    const openForm = (item) => {
        setEditing(item);
        form.resetFields();
        form.setFieldsValue(item.id ? item : { type: 'veg', spicy: false, available: true });
    };

    const save = async (values) => {
        try {
            if (editing.id) {
                await protectedApi.put(`/api/menu/items/${editing.id}`, values);
            } else {
                await protectedApi.post('/api/menu/items', { ...values, restaurantId });
            }
            message.success('Saved');
            setEditing(null);
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not save'));
        }
    };

    const remove = async (id) => {
        try {
            await protectedApi.delete(`/api/menu/items/${id}`);
            message.success('Deleted');
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not delete'));
        }
    };

    const toggleAvailable = async (item, available) => {
        try {
            await protectedApi.put(`/api/menu/items/${item.id}`, { available });
            load();
        } catch (err) {
            message.error(errorMessage(err, 'Could not update'));
        }
    };

    const columns = [
        { title: 'Name', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name) },
        { title: 'Category', dataIndex: 'category', filters: [...new Set(items.map((i) => i.category))].map((c) => ({ text: c, value: c })), onFilter: (v, r) => r.category === v },
        { title: 'Price', dataIndex: 'price', render: (p) => `$${p.toFixed(2)}`, sorter: (a, b) => a.price - b.price },
        { title: 'Type', dataIndex: 'type', render: (t) => <Tag color={TYPE_COLORS[t]}>{t}</Tag> },
        { title: 'Available', dataIndex: 'available', render: (v, r) => <Switch checked={v} onChange={(c) => toggleAvailable(r, c)} /> },
        {
            title: 'Actions',
            render: (_, r) => (
                <Space>
                    <Button size="small" onClick={() => openForm(r)}>Edit</Button>
                    <Popconfirm title="Delete this item?" onConfirm={() => remove(r.id)}>
                        <Button size="small" danger>Delete</Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const crumbs = [
        ...(role === 'owner' ? [{ label: 'Restaurants', to: '/dashboard' }] : []),
        { label: restaurantId, to: `/dashboard/${restaurantId}` },
        { label: 'Menu' }
    ];

    return (
        <PageLayout title="Menu" crumbs={crumbs}>
            <Button type="primary" style={{ marginBottom: 16 }} onClick={() => openForm({})}>Add item</Button>
            <Table rowKey="id" loading={loading} dataSource={items} columns={columns} pagination={{ pageSize: 10 }} />
            <Modal title={editing?.id ? 'Edit item' : 'Add item'} open={!!editing} onCancel={() => setEditing(null)} onOk={() => form.submit()} destroyOnClose forceRender>
                <Form form={form} layout="vertical" onFinish={save}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="category" label="Category" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="price" label="Price ($)" rules={[{ required: true }]}><InputNumber min={0} step={0.25} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="type" label="Type">
                        <Select options={[{ value: 'veg' }, { value: 'nonveg' }, { value: 'egg' }]} />
                    </Form.Item>
                    <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
                    <Form.Item name="spicy" label="Spicy" valuePropName="checked"><Switch /></Form.Item>
                    <Form.Item name="available" label="Available" valuePropName="checked"><Switch /></Form.Item>
                </Form>
            </Modal>
        </PageLayout>
    );
};

export default MenuPage;
