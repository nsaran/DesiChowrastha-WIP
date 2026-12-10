import React, { useContext } from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../utils/AuthProvider';

const Unauthorized = () => {
    const navigate = useNavigate();
    const { role, assignedRestaurant } = useContext(AuthContext);
    const home = role === 'owner' ? '/dashboard' : assignedRestaurant ? `/dashboard/${assignedRestaurant}` : '/login';
    return (
        <Result
            status="403"
            title="Not allowed"
            subTitle="Your role does not have access to this page."
            extra={<Button type="primary" onClick={() => navigate(home)}>Go back</Button>}
        />
    );
};

export default Unauthorized;
