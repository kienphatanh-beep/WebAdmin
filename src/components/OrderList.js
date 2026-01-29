import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { 
    Container, Typography, Table, TableBody, TableCell, TableContainer, 
    TableHead, TableRow, Paper, IconButton, Chip, Stack, Dialog, 
    DialogTitle, DialogContent, DialogActions, Grid, Pagination, 
    Box, LinearProgress, Snackbar, Alert, Divider, Card, CardContent, Button, Avatar,
    useTheme, Fade, Zoom
} from '@mui/material';
import { 
    Visibility, Refresh, ShoppingBag, Payments, 
    LocalShipping, CheckCircle, Cancel, Info, ReceiptLong, Person, CalendarMonth
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const OrderList = () => {
    const theme = useTheme();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(0);
    const [page, setPage] = useState(0);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [openDetail, setOpenDetail] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const showMessage = (msg, sev = 'success') => {
        setSnackbar({ open: true, message: msg, severity: sev });
    };

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.getAllOrders(page, 5);
            setOrders(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (error) {
            showMessage("Lỗi khi kết nối máy chủ", "error");
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleUpdateStatus = async (email, orderId, status) => {
        try {
            await api.updateOrderStatus(email, orderId, status);
            showMessage("Đã cập nhật trạng thái: " + status);
            fetchOrders();
            setOpenDetail(false);
        } catch (error) {
            showMessage("Lỗi khi cập nhật trạng thái", "error");
        }
    };

    const getStatusStyle = (status) => {
        const s = status?.toUpperCase() || '';
        if (s.includes('PENDING')) return { color: 'warning', label: 'Chờ xử lý' };
        if (s.includes('DELIVERED')) return { color: 'success', label: 'Hoàn tất' };
        if (s.includes('CANCELLED')) return { color: 'error', label: 'Đã hủy' };
        if (s.includes('SHIPPED')) return { color: 'info', label: 'Đang giao' };
        return { color: 'default', label: status };
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>{snackbar.message}</Alert>
            </Snackbar>

            {/* Header chuyên nghiệp */}
            <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                    <Typography variant="h4" fontWeight={900} color="primary" sx={{ letterSpacing: -1 }}>
                        QUẢN LÝ ĐƠN HÀNG
                    </Typography>
                    <Typography variant="body2" color="text.secondary">Hệ thống quản lý vận đơn và trạng thái giao hàng</Typography>
                </Box>
                <Button variant="outlined" startIcon={<Refresh />} onClick={fetchOrders} sx={{ borderRadius: 2 }}>Làm mới</Button>
            </Box>

            {/* Bảng Đơn Hàng mượt mà */}
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: '1px solid #eee', overflow: 'hidden' }}>
                {loading && <LinearProgress />}
                <Table>
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Mã Đơn</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Khách Hàng</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Ngày Đặt</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Tổng Tiền</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Trạng Thái</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Hành Động</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <AnimatePresence>
                            {orders.map((order, index) => (
                                <TableRow 
                                    component={motion.tr}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    key={order.orderId} hover
                                >
                                    <TableCell><Typography variant="subtitle2" fontWeight="bold">#{order.orderId}</Typography></TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.light', fontSize: 14 }}>{order.email[0].toUpperCase()}</Avatar>
                                            <Typography variant="body2">{order.email}</Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <CalendarMonth fontSize="inherit" color="disabled" />
                                            <Typography variant="body2">{new Date(order.orderDate).toLocaleDateString('vi-VN')}</Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="bold" color="primary">{formatCurrency(order.totalAmount)}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={getStatusStyle(order.orderStatus).label} 
                                            color={getStatusStyle(order.orderStatus).color} 
                                            size="small" variant="filled" sx={{ fontWeight: 'bold', borderRadius: 1.5 }}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton color="primary" onClick={() => { setSelectedOrder(order); setOpenDetail(true); }} sx={{ bgcolor: '#f0f7ff' }}>
                                            <Visibility fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </TableContainer>

            <Box display="flex" justifyContent="center" mt={4}>
                <Pagination count={totalPages} page={page + 1} onChange={(e, v) => setPage(v - 1)} color="primary" size="large" />
            </Box>

            {/* DIALOG CHI TIẾT INVOICE */}
            <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="md" fullWidth TransitionComponent={Fade}>
                {selectedOrder && (
                    <Box sx={{ p: 1 }}>
                        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <ReceiptLong color="primary" sx={{ fontSize: 35 }} />
                                <Box>
                                    <Typography variant="h5" fontWeight="black">CHI TIẾT HÓA ĐƠN</Typography>
                                    <Typography variant="caption" color="text.secondary">Mã đơn: #{selectedOrder.orderId} | Ngày đặt: {new Date(selectedOrder.orderDate).toLocaleDateString('vi-VN')}</Typography>
                                </Box>
                            </Stack>
                            <Chip label={getStatusStyle(selectedOrder.orderStatus).label} color={getStatusStyle(selectedOrder.orderStatus).color} />
                        </DialogTitle>

                        <DialogContent dividers sx={{ bgcolor: '#fcfcfc' }}>
                            <Grid container spacing={3}>
                                {/* Info Section */}
                                <Grid item xs={12} md={7}>
                                    <Card variant="outlined" sx={{ borderRadius: 3, borderStyle: 'dashed' }}>
                                        <CardContent>
                                            <Typography variant="subtitle2" color="primary" fontWeight="bold" gutterBottom display="flex" alignItems="center" gap={1}>
                                                <Person fontSize="small" /> THÔNG TIN KHÁCH HÀNG
                                            </Typography>
                                            <Divider sx={{ my: 1 }} />
                                            <Typography variant="body2"><strong>Tài khoản:</strong> {selectedOrder.email}</Typography>
                                            <Typography variant="body2"><strong>Phương thức:</strong> {selectedOrder.payment?.paymentMethod || 'Tiền mặt (COD)'}</Typography>
                                            <Typography variant="body2"><strong>Ghi chú:</strong> Không có ghi chú nào.</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} md={5}>
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight="bold" mb={1}>Trạng thái xử lý:</Typography>
                                        <Stack spacing={1}>
                                            <Button fullWidth variant="contained" color="info" startIcon={<LocalShipping />} onClick={() => handleUpdateStatus(selectedOrder.email, selectedOrder.orderId, 'SHIPPED')}>Giao hàng</Button>
                                            <Button fullWidth variant="contained" color="success" startIcon={<CheckCircle />} onClick={() => handleUpdateStatus(selectedOrder.email, selectedOrder.orderId, 'DELIVERED')}>Hoàn tất</Button>
                                            <Button fullWidth variant="text" color="error" startIcon={<Cancel />} onClick={() => handleUpdateStatus(selectedOrder.email, selectedOrder.orderId, 'CANCELLED')}>Hủy đơn hàng</Button>
                                        </Stack>
                                    </Box>
                                </Grid>

                                {/* Product List Section - FIX LỖI TẠI ĐÂY */}
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" fontWeight="bold" mb={1} display="flex" alignItems="center" gap={1}>
                                        <ShoppingBag fontSize="small" color="primary" /> Danh sách sản phẩm
                                    </Typography>
                                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                        <Table>
                                            <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                                                <TableRow>
                                                    <TableCell>Sản phẩm</TableCell>
                                                    <TableCell align="center">Số lượng</TableCell>
                                                    <TableCell align="right">Đơn giá</TableCell>
                                                    <TableCell align="right">Thành tiền</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {selectedOrder.orderItems?.map((item) => {
                                                    // KHỚP TÊN BIẾN VỚI ENTITY BACKEND CỦA BẠN: orderedProductPrice
                                                    const price = item.orderedProductPrice || 0;
                                                    const quantity = item.quantity || 0;
                                                    const subtotal = price * quantity;

                                                    return (
                                                        <TableRow key={item.orderItemId}>
                                                            <TableCell>
                                                                <Stack direction="row" spacing={2} alignItems="center">
                                                                    <Avatar 
                                                                        src={`${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/products/image/${item.product?.image}`} 
                                                                        variant="rounded" sx={{ width: 45, height: 45 }}
                                                                    >P</Avatar>
                                                                    <Box>
                                                                        <Typography variant="body2" fontWeight="bold">{item.product?.productName}</Typography>
                                                                        <Typography variant="caption" color="text.secondary">ID: {item.product?.productId}</Typography>
                                                                    </Box>
                                                                </Stack>
                                                            </TableCell>
                                                            <TableCell align="center">{quantity}</TableCell>
                                                            <TableCell align="right">{formatCurrency(price)}</TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>{formatCurrency(subtotal)}</TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                                <TableRow sx={{ bgcolor: '#f1f5f9' }}>
                                                    <TableCell colSpan={3} align="right"><Typography fontWeight="bold">TỔNG TIỀN THANH TOÁN:</Typography></TableCell>
                                                    <TableCell align="right">
                                                        <Typography variant="h6" color="error" fontWeight="black">
                                                            {formatCurrency(selectedOrder.totalAmount)}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions sx={{ p: 2 }}>
                            <Button onClick={() => setOpenDetail(false)}>Đóng lại</Button>
                            <Button variant="contained" disableElevation onClick={() => window.print()}>In hóa đơn</Button>
                        </DialogActions>
                    </Box>
                )}
            </Dialog>
        </Container>
    );
};

export default OrderList;