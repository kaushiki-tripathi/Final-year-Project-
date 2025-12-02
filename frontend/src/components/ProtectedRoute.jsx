import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    // 1. Retrieve the token and user data from sessionStorage
    
    // --- THIS IS THE FIX ---
    const token = sessionStorage.getItem('accessToken'); 
    const userStorage = sessionStorage.getItem('user');
    // -----------------------

    let user = null;
    let userRole = null;

    if (userStorage) {
        try {
            user = JSON.parse(userStorage);
            userRole = user.role; 
        } catch (e) {
            console.error("Error parsing user data:", e);
        }
    }

    // 2. Check Authentication Status
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // 3. Check Authorization (Role)
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        alert("Access Denied: You do not have permission to view this page.");
        return <Navigate to="/" replace />;
    }

    // 4. If checks pass, render the child component
    return children;
};

export default ProtectedRoute;