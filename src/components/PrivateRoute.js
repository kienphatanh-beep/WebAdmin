import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = () => {
    // Lấy token và role từ localStorage
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole'); 
    
    // 🔥 ĐIỀU KIỆN BẢO MẬT KÉP:
    // 1. Phải có Token (đã đăng nhập)
    // 2. Role phải là ADMIN
    const isAuthenticated = token && role === 'ADMIN';

    if (isAuthenticated) {
        return <Outlet />;
    } else {
        // Nếu có token nhưng không phải Admin (ví dụ user thường cố truy cập) -> Xóa token và đá về login
        if (token && role !== 'ADMIN') {
            localStorage.clear(); 
        }
        return <Navigate to="/login" replace />;
    }
};

export default PrivateRoute;