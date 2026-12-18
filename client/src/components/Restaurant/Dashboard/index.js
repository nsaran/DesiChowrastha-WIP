
import React, { useContext } from 'react';
import { Card, Row, Col } from 'antd';
import { Link, useParams } from 'react-router-dom';
import PageLayout from '../../common/PageLayout';
import { AuthContext } from '../../../utils/AuthProvider';

// Add a new feature here to make it show up on the dashboard. `roles` mirrors
// the allowedRoles of the matching route in App.js.
const SECTIONS = [
    { path: 'menu', title: 'Menu', description: 'Add, edit and hide dishes', roles: ['owner', 'manager'] },
    { path: 'orders', title: 'Orders', description: 'Track and update orders', roles: ['owner', 'manager', 'chef'] },
    { path: 'inventoryManagement', title: 'Inventory', description: 'Stock levels and usage', roles: ['owner'] },
    { path: 'supplierInvoices', title: 'Supplier Invoice Verification', description: 'Verify supplier invoices and detect billing discrepancies', roles: ['owner'] }
];

const RestaurantDashboard = () => {
    const { restaurantId } = useParams();
    const { role } = useContext(AuthContext);
    const crumbs = role === 'owner' ? [{ label: 'Restaurants', to: '/dashboard' }, { label: restaurantId }] : [{ label: restaurantId }];

    return (
        <PageLayout title={`Dashboard - ${restaurantId}`} crumbs={crumbs}>
            <Row gutter={[16, 16]}>
                {SECTIONS.filter((s) => s.roles.includes(role)).map((s) => (
                    <Col key={s.path} xs={24} md={12} lg={8}>
                        <Link to={`/dashboard/${restaurantId}/${s.path}`}>
                            <Card hoverable title={s.title}>{s.description}</Card>
                        </Link>
                    </Col>
                ))}
            </Row>
        </PageLayout>
    );
};

export default RestaurantDashboard;
