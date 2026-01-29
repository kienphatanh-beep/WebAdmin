import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Box, CssBaseline } from '@mui/material';

// Components
import Sidebar from './components/Sidebar';
import DashboardHome from './components/DashboardHome';
import ProductList from './components/ProductList';
import CategoryList from './components/CategoryList';
import LoginAdmin from './components/LoginAdmin';
import PrivateRoute from './components/PrivateRoute';
import OrderList from './components/OrderList'; 
import UserList from './components/UserList';
// Trang Placeholder
const OrderPage = () => <h1>🛒 Quản Lý Đơn Hàng (Sắp ra mắt)</h1>;
const UserPage = () => <h1>👥 Quản Lý Khách Hàng (Sắp ra mắt)</h1>;

// Layout dành riêng cho Admin (Có Sidebar)
const AdminLayout = () => {
    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            {/* Sidebar nằm ở đây để hiển thị xuyên suốt trong Admin */}
            <Sidebar />
            <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: '#f4f6f8', minHeight: '100vh', overflow: 'auto' }}>
                <Outlet /> {/* Nội dung các trang con sẽ hiện ở đây */}
            </Box>
        </Box>
    );
};

function App() {
    return (
        <Router>
            <Routes>
                {/* 1. Route công khai: Trang Login (Không hiện Sidebar) */}
                <Route path="/login" element={<LoginAdmin />} />

                {/* 2. Route được bảo vệ: Phải đăng nhập mới vào được */}
                <Route element={<PrivateRoute />}>
                    <Route element={<AdminLayout />}>
                        <Route path="/" element={<DashboardHome />} />
                        <Route path="/products" element={<ProductList />} />
                        <Route path="/categories" element={<CategoryList />} />
                        <Route path="/orders" element={<OrderList />} />
                        <Route path="/users" element={<UserList />} />
                    </Route>
                </Route>

                {/* 3. Xử lý trang 404 */}
                <Route path="*" element={<Box sx={{p:3}}><h2>404 - Trang không tồn tại</h2></Box>} />
            </Routes>
        </Router>
    );
}

export default App;