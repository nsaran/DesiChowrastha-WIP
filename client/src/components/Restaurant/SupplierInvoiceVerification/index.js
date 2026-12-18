
import React, { useCallback, useEffect, useState } from 'react';
import {
    Table, Button, Form, Input, InputNumber,
    Select, Tag, Card, Row, Col, Statistic,
    Modal, Alert, message
} from 'antd';
import { useParams } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { protectedApi, errorMessage } from '../../../utils/api';

const money = (value) => `$${Number(value).toFixed(2)}`;

const SupplierInvoiceVerification = () => {
    const { restaurantId } = useParams();

    const [suppliers, setSuppliers] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [selectedPO, setSelectedPO] = useState(null);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [form] = Form.useForm();

    const load = useCallback(async () => {
        setLoading(true);

        try {
            const [referenceRes, invoiceRes] = await Promise.all([
                protectedApi.get('/api/supplier-invoices/reference-data'),
                protectedApi.get('/api/supplier-invoices')
            ]);

            setSuppliers(referenceRes.data.suppliers);

            setPurchaseOrders(
                referenceRes.data.purchaseOrders.filter(
                    (po) => po.restaurantId === restaurantId
                )
            );

            setInvoices(
                invoiceRes.data.filter(
                    (invoice) => invoice.restaurantId === restaurantId
                )
            );
        } catch (err) {
            message.error(
                errorMessage(err, 'Could not load supplier invoices')
            );
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        load();
    }, [load]);

    const selectPurchaseOrder = (purchaseOrderId) => {
        const po = purchaseOrders.find(
            (item) => item.id === purchaseOrderId
        );

        setSelectedPO(po || null);

        if (po) {
            form.setFieldsValue({
                items: po.items.map((item) => ({
                    inventoryItemId: item.inventoryItemId,
                    quantity: null,
                    unitPrice: null
                }))
            });
        }
    };

    const verifyInvoice = async (values) => {
        if (!selectedPO) {
            message.error('Please select a purchase order');
            return;
        }

        setSubmitting(true);

        try {
            const response = await protectedApi.post(
                '/api/supplier-invoices/verify',
                {
                    invoiceNumber: values.invoiceNumber,
                    supplierId: selectedPO.supplierId,
                    purchaseOrderId: selectedPO.id,
                    items: values.items
                }
            );

            setSelectedInvoice(response.data);

            if (response.data.status === 'VERIFIED') {
                message.success('Invoice verified successfully');
            } else {
                message.warning('Invoice discrepancies detected');
            }

            form.resetFields();
            setSelectedPO(null);
            await load();

        } catch (err) {
            message.error(
                errorMessage(err, 'Invoice verification failed')
            );
        } finally {
            setSubmitting(false);
        }
    };

    const totalInvoices = invoices.length;

    const verifiedInvoices = invoices.filter(
        (invoice) => invoice.status === 'VERIFIED'
    ).length;

    const reviewRequired = invoices.filter(
        (invoice) => invoice.status === 'REVIEW_REQUIRED'
    ).length;

    const potentialOvercharge = invoices.reduce(
        (total, invoice) =>
            total + Math.max(0, invoice.difference),
        0
    );

    const invoiceColumns = [
        {
            title: 'Invoice Number',
            dataIndex: 'invoiceNumber'
        },
        {
            title: 'Supplier',
            dataIndex: 'supplierName'
        },
        {
            title: 'Purchase Order',
            dataIndex: 'purchaseOrderId'
        },
        {
            title: 'Expected Amount',
            dataIndex: 'expectedTotal',
            render: money
        },
        {
            title: 'Billed Amount',
            dataIndex: 'invoiceTotal',
            render: money
        },
        {
            title: 'Difference',
            dataIndex: 'difference',
            render: (value) => (
                <span style={{
                    color: value > 0 ? '#cf1322' : 'inherit'
                }}>
                    {money(value)}
                </span>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            render: (status) => (
                <Tag color={
                    status === 'VERIFIED' ? 'green' : 'orange'
                }>
                    {status === 'VERIFIED'
                        ? 'Verified'
                        : 'Review Required'}
                </Tag>
            )
        },
        {
            title: 'Actions',
            render: (_, invoice) => (
                <Button
                    size="small"
                    onClick={() => setSelectedInvoice(invoice)}
                >
                    View Details
                </Button>
            )
        }
    ];

    const detailColumns = [
        {
            title: 'Ingredient',
            dataIndex: 'name'
        },
        {
            title: 'Ordered Qty',
            dataIndex: 'orderedQuantity'
        },
        {
            title: 'Received Qty',
            dataIndex: 'receivedQuantity'
        },
        {
            title: 'Billed Qty',
            dataIndex: 'billedQuantity'
        },
        {
            title: 'Expected Price',
            dataIndex: 'expectedUnitPrice',
            render: money
        },
        {
            title: 'Billed Price',
            dataIndex: 'billedUnitPrice',
            render: (value) =>
                value == null ? 'N/A' : money(value)
        },
        {
            title: 'Difference',
            dataIndex: 'difference',
            render: money
        },
        {
            title: 'Verification',
            dataIndex: 'issues',
            render: (issues) =>
                issues.length === 0 ? (
                    <Tag color="green">Matched</Tag>
                ) : (
                    issues.map((issue) => (
                        <Tag color="red" key={issue}>
                            {issue.replace(/_/g, ' ')}
                        </Tag>
                    ))
                )
        }
    ];

    return (
        <PageLayout
            title="Supplier Invoice Verification"
            crumbs={[
                { label: 'Restaurants', to: '/dashboard' },
                {
                    label: restaurantId,
                    to: `/dashboard/${restaurantId}`
                },
                { label: 'Supplier Invoices' }
            ]}
        >
            <Alert
                message="Smart Supplier Invoice Verification"
                description="Compare supplier invoices with purchase orders and goods receipts to identify potential billing discrepancies."
                type="info"
                showIcon
                style={{ marginBottom: 20 }}
            />

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Invoices"
                            value={totalInvoices}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Verified Invoices"
                            value={verifiedInvoices}
                            valueStyle={{ color: '#389e0d' }}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Review Required"
                            value={reviewRequired}
                            valueStyle={{ color: '#d48806' }}
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Potential Net Overcharge"
                            value={potentialOvercharge}
                            precision={2}
                            prefix="$"
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title="Verify New Invoice"
                style={{ marginBottom: 24 }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={verifyInvoice}
                >
                    <Form.Item
                        name="invoiceNumber"
                        label="Invoice Number"
                        rules={[{
                            required: true,
                            whitespace: true
                        }]}
                    >
                        <Input placeholder="INV-1001" />
                    </Form.Item>

                    <Form.Item
                        name="purchaseOrderId"
                        label="Purchase Order"
                        rules={[{ required: true }]}
                    >
                        <Select
                            placeholder="Select purchase order"
                            loading={loading}
                            onChange={selectPurchaseOrder}
                            options={purchaseOrders.map((po) => ({
                                value: po.id,
                                label: `${po.id} - ${
                                    suppliers.find(
                                        (s) => s.id === po.supplierId
                                    )?.name || po.supplierId
                                }`,
                                disabled: invoices.some(
                                    (inv) => inv.purchaseOrderId === po.id
                                )
                            }))}
                        />
                    </Form.Item>

                    {!loading && purchaseOrders.length === 0 && (
                        <Alert
                            message="No purchase orders available for this restaurant."
                            type="warning"
                            style={{ marginBottom: 16 }}
                        />
                    )}

                    {selectedPO && selectedPO.items.map(
                        (item, index) => (
                            <Card
                                key={item.inventoryItemId}
                                size="small"
                                title={`${item.name} (${item.unit})`}
                                style={{ marginBottom: 12 }}
                            >
                                <Form.Item
                                    name={[
                                        'items',
                                        index,
                                        'inventoryItemId'
                                    ]}
                                    hidden
                                >
                                    <Input />
                                </Form.Item>

                                <Row gutter={16}>
                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name={[
                                                'items',
                                                index,
                                                'quantity'
                                            ]}
                                            label="Billed Quantity"
                                            rules={[{ required: true }]}
                                        >
                                            <InputNumber
                                                min={0.001}
                                                precision={3}
                                                style={{ width: '100%' }}
                                            />
                                        </Form.Item>
                                    </Col>

                                    <Col xs={24} sm={12}>
                                        <Form.Item
                                            name={[
                                                'items',
                                                index,
                                                'unitPrice'
                                            ]}
                                            label="Billed Unit Price ($)"
                                            rules={[{ required: true }]}
                                        >
                                            <InputNumber
                                                min={0}
                                                precision={2}
                                                style={{ width: '100%' }}
                                            />
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </Card>
                        )
                    )}

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        disabled={!selectedPO || loading}
                    >
                        Verify Invoice
                    </Button>
                </Form>
            </Card>

            <Card title="Invoice Verification History">
                <Table
                    rowKey="id"
                    loading={loading}
                    dataSource={invoices}
                    columns={invoiceColumns}
                    scroll={{ x: 1000 }}
                />
            </Card>

            <Modal
                title={`Invoice Details - ${
                    selectedInvoice?.invoiceNumber || ''
                }`}
                open={!!selectedInvoice}
                onCancel={() => setSelectedInvoice(null)}
                footer={null}
                width={1100}
            >
                {selectedInvoice && (
                    <>
                        <Alert
                            message={
                                selectedInvoice.status === 'VERIFIED'
                                    ? 'Invoice verified successfully'
                                    : 'Discrepancies detected - Review required'
                            }
                            type={
                                selectedInvoice.status === 'VERIFIED'
                                    ? 'success'
                                    : 'warning'
                            }
                            showIcon
                            style={{ marginBottom: 20 }}
                        />

                        <Row gutter={[16, 16]}
                            style={{ marginBottom: 20 }}>
                            <Col span={8}>
                                <Statistic
                                    title="Expected Amount"
                                    value={selectedInvoice.expectedTotal}
                                    precision={2}
                                    prefix="$"
                                />
                            </Col>

                            <Col span={8}>
                                <Statistic
                                    title="Billed Amount"
                                    value={selectedInvoice.invoiceTotal}
                                    precision={2}
                                    prefix="$"
                                />
                            </Col>

                            <Col span={8}>
                                <Statistic
                                    title="Net Difference"
                                    value={selectedInvoice.difference}
                                    precision={2}
                                    prefix="$"
                                />
                            </Col>
                        </Row>

                        <Table
                            rowKey="inventoryItemId"
                            dataSource={selectedInvoice.items}
                            columns={detailColumns}
                            pagination={false}
                            scroll={{ x: 1000 }}
                        />
                    </>
                )}
            </Modal>
        </PageLayout>
    );
};

export default SupplierInvoiceVerification;
