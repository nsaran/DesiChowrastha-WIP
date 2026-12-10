import React, { useContext } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthContext } from './AuthProvider';

/**
 * Wrap a page to restrict it by role. Managers and chefs may only open the
 * restaurant they are assigned to. Same behaviour as the real app.
 */
const RoleProtectedRoute = ({ allowedRoles, children }) => {
    const { currentUser, role, assignedRestaurant, loading } = useContext(AuthContext);
    const { restaurantId } = useParams();

    if (loading) return <Spin style={{ display: 'block', margin: '20vh auto' }} />;
    if (!currentUser) return <Navigate to="/login" replace />;
    if (!allowedRoles.includes(role)) return <Navigate to="/unauthorized" replace />;
    if (role !== 'owner' && restaurantId && restaurantId !== assignedRestaurant) {
        return <Navigate to="/unauthorized" replace />;
    }
    return children;
};

export default RoleProtectedRoute;
