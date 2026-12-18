
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './utils/AuthProvider';
import RoleProtectedRoute from './utils/RoleProtectedRoute';
import AdminLogin from './components/Auth/AdminLogin';
import AdminDashboard from './components/Auth/AdminDashboard';
import Unauthorized from './components/Auth/Unauthorized';
import RestaurantDashboard from './components/Restaurant/Dashboard';
import MenuComponent from './components/Restaurant/Menu';
import OrdersComponent from './components/Restaurant/Orders';
import InventoryManagementComponent from './components/Restaurant/InventoryManagement';
import SupplierInvoiceVerification from './components/Restaurant/SupplierInvoiceVerification';

/**
 * Route table. Same pattern as the real app: wrap each page in
 * RoleProtectedRoute and list who may open it.
 * To add a page: create the component, add an import and a <Route> here,
 * then add a card in Restaurant/Dashboard.
 */
const App = () => (
    <AuthProvider>
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<AdminLogin />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Owner only */}
                <Route path="/dashboard" element={<RoleProtectedRoute allowedRoles={['owner']}><AdminDashboard /></RoleProtectedRoute>} />
                <Route path="/dashboard/:restaurantId/inventoryManagement" element={<RoleProtectedRoute allowedRoles={['owner']}><InventoryManagementComponent /></RoleProtectedRoute>} />
                <Route path="/dashboard/:restaurantId/supplierInvoices" element={<RoleProtectedRoute allowedRoles={['owner']}><SupplierInvoiceVerification /></RoleProtectedRoute>} />

                {/* Owner, manager and chef */}
                <Route path="/dashboard/:restaurantId" element={<RoleProtectedRoute allowedRoles={['owner', 'manager', 'chef']}><RestaurantDashboard /></RoleProtectedRoute>} />
                <Route path="/dashboard/:restaurantId/orders" element={<RoleProtectedRoute allowedRoles={['owner', 'manager', 'chef']}><OrdersComponent /></RoleProtectedRoute>} />

                {/* Owner and manager */}
                <Route path="/dashboard/:restaurantId/menu" element={<RoleProtectedRoute allowedRoles={['owner', 'manager']}><MenuComponent /></RoleProtectedRoute>} />

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    </AuthProvider>
);

export default App;
