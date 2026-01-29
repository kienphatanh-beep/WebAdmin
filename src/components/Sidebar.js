import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Typography, Box, Divider } from '@mui/material';
import { Dashboard, Inventory, Category, ShoppingCart, People, Logout } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { text: 'Dashboard', icon: <Dashboard />, path: '/' },
        { text: 'Sản Phẩm', icon: <Inventory />, path: '/products' },
        { text: 'Danh Mục', icon: <Category />, path: '/categories' },
        { text: 'Đơn Hàng', icon: <ShoppingCart />, path: '/orders' },
        { text: 'Khách Hàng', icon: <People />, path: '/users' },
    ];

    const handleLogout = () => {
        // 1. Xóa thông tin xác thực
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        
        // 2. Chuyển về trang login
        navigate('/login');
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: 260,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: { 
                    width: 260, 
                    boxSizing: 'border-box', 
                    bgcolor: '#1e1e2d', 
                    color: '#fff',
                    display: 'flex',         // Thêm flex để căn chỉnh layout
                    flexDirection: 'column'  // Xếp dọc để đẩy logout xuống dưới
                },
            }}
        >
            {/* Header */}
            <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: '#00d2ff' }}>
                    ADMIN PRO
                </Typography>
            </Box>
            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />

            {/* Menu List */}
            <List sx={{ mt: 2, flexGrow: 1 }}> {/* flexGrow: 1 để chiếm khoảng trống còn lại */}
                {menuItems.map((item) => (
                    <ListItem 
                        button 
                        key={item.text} 
                        onClick={() => navigate(item.path)}
                        sx={{
                            mb: 1, mx: 1, borderRadius: 2,
                            bgcolor: location.pathname === item.path ? '#00d2ff' : 'transparent',
                            '&:hover': { bgcolor: location.pathname === item.path ? '#00b8e6' : 'rgba(255,255,255,0.05)' },
                            color: location.pathname === item.path ? '#fff' : '#a6a6b0',
                            transition: 'all 0.3s'
                        }}
                    >
                        <ListItemIcon sx={{ color: 'inherit' }}>{item.icon}</ListItemIcon>
                        <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 500 }} />
                    </ListItem>
                ))}
            </List>

            {/* Logout Section (Nằm dưới cùng) */}
            <Box sx={{ p: 2 }}>
                <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 2 }} />
                <ListItem 
                    button 
                    onClick={handleLogout}
                    sx={{
                        borderRadius: 2,
                        color: '#ff4d4f', // Màu đỏ báo hiệu thoát
                        '&:hover': { bgcolor: 'rgba(255, 77, 79, 0.1)' },
                        transition: 'all 0.3s'
                    }}
                >
                    <ListItemIcon sx={{ color: 'inherit' }}> <Logout /> </ListItemIcon>
                    <ListItemText primary="Đăng Xuất" primaryTypographyProps={{ fontWeight: 600 }} />
                </ListItem>
            </Box>
        </Drawer>
    );
};

export default Sidebar;