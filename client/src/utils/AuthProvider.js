import React, { createContext, useState, useEffect, useCallback } from 'react';
import { publicApi, protectedApi, TOKEN_KEY } from './api';

export const AuthContext = createContext();

/**
 * Same shape as the real AuthProvider: { currentUser, role, assignedRestaurant, loading, ... }
 * so components written here move across to the real app unchanged.
 * The difference is underneath. Real: Firebase. Here: a mock token in localStorage.
 */
export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On first load, restore the session if a token is saved.
    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            setLoading(false);
            return;
        }
        protectedApi
            .get('/api/auth/me')
            .then((res) => setCurrentUser(res.data.user))
            .catch(() => localStorage.removeItem(TOKEN_KEY))
            .finally(() => setLoading(false));
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await publicApi.post('/api/auth/login', { email, password });
        localStorage.setItem(TOKEN_KEY, res.data.token);
        setCurrentUser(res.data.user);
        return res.data.user;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setCurrentUser(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                role: currentUser?.role || null,
                assignedRestaurant: currentUser?.restaurantId || null,
                loading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
