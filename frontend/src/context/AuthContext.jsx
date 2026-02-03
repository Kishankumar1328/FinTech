import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // In a real app, we might fetch user profile here
            setUser({ loggedIn: true });
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        const response = await axios.post('/api/v1/auth/login', formData);
        const { access_token } = response.data;
        localStorage.setItem('token', access_token);
        setUser({ loggedIn: true });
        return true;
    };

    const signup = async (email, password) => {
        const response = await axios.post('/api/v1/auth/signup', { email, password });
        const { access_token } = response.data;
        localStorage.setItem('token', access_token);
        setUser({ loggedIn: true });
        return true;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
