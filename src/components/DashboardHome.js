import React, { useEffect, useState, useMemo } from 'react';
import { 
    Grid, Paper, Typography, Box, Card, CardContent, Divider, 
    Avatar, List, ListItem, ListItemText, ListItemAvatar, 
    LinearProgress, Chip, useTheme, Tooltip as MuiTooltip
} from '@mui/material';
import { 
    Inventory, AttachMoney, ShoppingCart, People, TrendingUp, 
    Stars, BarChart as BarIcon, CalendarToday, ShowChart
} from '@mui/icons-material';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, AreaChart, Area, Cell, LineChart, Line 
} from 'recharts';
import api from '../services/api';
import { motion } from 'framer-motion';

// --- ANIMATION CONFIG ---
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
};

// --- SUB-COMPONENT: THẺ THỐNG KÊ ---
const StatCard = ({ title, value, icon, color, delay }) => (
    <Grid item xs={12} sm={6} md={3}>
        <motion.div variants={itemVariants}>
            <Card sx={{ 
                background: color, 
                color: 'white', 
                borderRadius: 5, 
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                '&:hover': { transform: 'translateY(-5px)', transition: '0.3s' }
            }}>
                <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                            <Typography variant="h4" fontWeight="900" sx={{ mb: 0.5 }}>{value}</Typography>
                            <Typography variant="subtitle2" sx={{ opacity: 0.8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
                            {icon}
                        </Avatar>
                    </Box>
                </CardContent>
                {/* Trang trí nền */}
                <Box sx={{ 
                    position: 'absolute', right: -20, bottom: -20, 
                    width: 120, height: 120, borderRadius: '50%', 
                    bgcolor: 'rgba(255,255,255,0.1)' 
                }} />
            </Card>
        </motion.div>
    </Grid>
);

const DashboardHome = () => {
    const theme = useTheme();
    const [rawData, setRawData] = useState({ products: [], orders: [], users: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);
            try {
                const [prodRes, orderRes, userRes] = await Promise.all([
                    api.getProducts(0, 1000), 
                    api.getAllOrders(0, 1000),
                    api.getUsers(0, 1000)
                ]);

                setRawData({
                    products: prodRes?._embedded?.productDTOList || prodRes?.content || [],
                    orders: orderRes?.content || [],
                    users: userRes?._embedded?.userDTOList || userRes?.content || []
                });
            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, []);

    // --- LOGIC TÍNH TOÁN DỮ LIỆU ---
    const stats = useMemo(() => {
        const { orders, products, users } = rawData;
        const deliveredOrders = orders.filter(o => o.orderStatus === 'DELIVERED');

        // 1. Tổng doanh thu
        const totalRevenue = deliveredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        // 2. Doanh thu theo tháng
        const monthlyMap = {};
        deliveredOrders.forEach(o => {
            const m = `T${new Date(o.orderDate).getMonth() + 1}`;
            monthlyMap[m] = (monthlyMap[m] || 0) + o.totalAmount;
        });
        const monthlyChart = Object.keys(monthlyMap).map(k => ({ name: k, revenue: monthlyMap[k] }));

        // 3. Doanh thu theo ngày (7 ngày gần nhất)
        const dailyMap = {};
        const today = new Date();
        for(let i=6; i>=0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
            dailyMap[dateStr] = 0;
        }

        deliveredOrders.forEach(o => {
            const dateStr = new Date(o.orderDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
            if (dailyMap[dateStr] !== undefined) {
                dailyMap[dateStr] += o.totalAmount;
            }
        });
        const dailyChart = Object.keys(dailyMap).map(k => ({ name: k, revenue: dailyMap[k] }));

        // 4. Top sản phẩm
        const productMap = {};
        deliveredOrders.forEach(o => {
            o.orderItems?.forEach(item => {
                const n = item.product?.productName || "Sản phẩm";
                productMap[n] = (productMap[n] || 0) + item.quantity;
            });
        });
        const topSelling = Object.keys(productMap)
            .map(n => ({ name: n, count: productMap[n] }))
            .sort((a,b) => b.count - a.count).slice(0, 5);

        return { totalRevenue, monthlyChart, dailyChart, topSelling };
    }, [rawData]);

    const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    if (loading) return (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="60vh">
            <LinearProgress sx={{ width: '300px', borderRadius: 5, height: 10 }} />
            <Typography variant="button" sx={{ mt: 2, color: 'text.secondary' }}>Đang bóc tách dữ liệu...</Typography>
        </Box>
    );

    return (
        <Box component={motion.div} variants={containerVariants} initial="hidden" animate="visible" sx={{ pb: 5 }}>
            {/* Header */}
            <Box mb={5} display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                    <Typography variant="h3" fontWeight={900} color="text.primary" sx={{ letterSpacing: -1.5 }}>DASHBOARD</Typography>
                    <Typography variant="body1" color="text.secondary">Thống kê hoạt động kinh doanh toàn thời gian</Typography>
                </Box>
                <Chip icon={<TrendingUp color="success" />} label="Dữ liệu trực tuyến" sx={{ fontWeight: 'bold', p: 2 }} color="primary" variant="outlined" />
            </Box>

            {/* Thẻ Thống Kê */}
            <Grid container spacing={4} sx={{ mb: 6 }}>
                <StatCard title="Doanh Thu" value={formatCurrency(stats.totalRevenue)} icon={<AttachMoney />} color="linear-gradient(135deg, #1e3a8a, #3b82f6)" />
                <StatCard title="Đơn Hàng" value={rawData.orders.length} icon={<ShoppingCart />} color="linear-gradient(135deg, #9a3412, #f97316)" />
                <StatCard title="Sản Phẩm" value={rawData.products.length} icon={<Inventory />} color="linear-gradient(135deg, #5b21b6, #8b5cf6)" />
                <StatCard title="Thành Viên" value={rawData.users.length} icon={<People />} color="linear-gradient(135deg, #065f46, #10b981)" />
            </Grid>

            <Grid container spacing={4}>
                {/* BIỂU ĐỒ DOANH THU THÁNG */}
                <Grid item xs={12} lg={7}>
                    <Paper component={motion.div} variants={itemVariants} sx={{ p: 4, borderRadius: 6, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom display="flex" alignItems="center" gap={1}>
                            <ShowChart color="primary" /> DOANH THU THEO THÁNG
                        </Typography>
                        <Divider sx={{ mb: 4 }} />
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={stats.monthlyChart}>
                                <defs>
                                    <linearGradient id="colorMonth" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000000}M`} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: 15, border: 'none', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}
                                    formatter={(v) => formatCurrency(v)}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorMonth)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* BIỂU ĐỒ DOANH THU NGÀY */}
                <Grid item xs={12} lg={5}>
                    <Paper component={motion.div} variants={itemVariants} sx={{ p: 4, borderRadius: 6, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom display="flex" alignItems="center" gap={1}>
                            <CalendarToday color="secondary" /> DOANH THU 7 NGÀY GẦN NHẤT
                        </Typography>
                        <Divider sx={{ mb: 4 }} />
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={stats.dailyChart}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis hide />
                                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(v) => formatCurrency(v)} />
                                <Bar dataKey="revenue" fill="#8b5cf6" radius={[10, 10, 10, 10]} barSize={25} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* TOP SẢN PHẨM BÁN CHẠY */}
                <Grid item xs={12}>
                    <Paper component={motion.div} variants={itemVariants} sx={{ p: 4, borderRadius: 6 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom display="flex" alignItems="center" gap={1}>
                            <Stars color="warning" /> TOP 5 SẢN PHẨM BÁN CHẠY NHẤT
                        </Typography>
                        <Divider sx={{ mb: 3 }} />
                        <Grid container spacing={2}>
                            {stats.topSelling.map((item, idx) => (
                                <Grid item xs={12} sm={6} md={2.4} key={idx}>
                                    <Card variant="outlined" sx={{ textAlign: 'center', py: 3, borderRadius: 4, transition: '0.3s', '&:hover': { bgcolor: '#f8fafc' } }}>
                                        <Avatar sx={{ mx: 'auto', mb: 2, bgcolor: idx === 0 ? '#fbbf24' : '#e2e8f0', width: 50, height: 50, fontWeight: 'bold' }}>
                                            {idx + 1}
                                        </Avatar>
                                        <Typography variant="body2" fontWeight="bold" noWrap sx={{ px: 2 }}>{item.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">Đã bán: {item.count}</Typography>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default DashboardHome;