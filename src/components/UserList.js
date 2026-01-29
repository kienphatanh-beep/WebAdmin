import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { 
    Container, Typography, Table, TableBody, TableCell, TableContainer, 
    TableHead, TableRow, Paper, IconButton, Chip, Stack, Dialog, 
    DialogTitle, DialogContent, DialogActions, Grid, Pagination, 
    Box, LinearProgress, Snackbar, Alert, Button, Avatar, Tooltip, Divider
} from '@mui/material';
import { 
    Delete, History, Refresh, Email, Person, Badge, 
    ShoppingBag, Info, ErrorOutline, VerifiedUser
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(0);
    const [page, setPage] = useState(0);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Trạng thái Lịch sử đơn hàng
    const [openHistory, setOpenHistory] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [userOrders, setUserOrders] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);

    // Trạng thái Xóa
    const [openConfirm, setOpenConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const showMessage = (msg, sev = 'success') => {
        setSnackbar({ open: true, message: msg, severity: sev });
    };

    // Load danh sách người dùng
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.getUsers(page, 5);
            // Bóc tách HATEOAS: _embedded.userDTOList
            const list = data?._embedded?.userDTOList || data?.content || (Array.isArray(data) ? data : []);
            setUsers(list);
            setTotalPages(data?.page?.totalPages || data?.totalPages || 0);
        } catch (error) {
            showMessage("Không thể tải danh sách người dùng", "error");
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    // Xử lý xem lịch sử đơn hàng
    const handleViewHistory = async (user) => {
        setSelectedUser(user);
        setOpenHistory(true);
        setHistoryLoading(true);
        try {
            const orders = await api.getOrdersByUser(user.email);
            setUserOrders(orders || []);
        } catch (error) {
            showMessage("Không thể tải lịch sử đơn hàng", "error");
        } finally {
            setHistoryLoading(false);
        }
    };

    // Xử lý xóa người dùng
    const handleDeleteUser = async () => {
        try {
            await api.deleteUser(deleteId);
            showMessage("Đã xóa người dùng thành công");
            setOpenConfirm(false);
            fetchUsers();
        } catch (error) {
            showMessage("Lỗi: Không thể xóa người dùng này", "error");
        }
    };

    const formatCurrency = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>{snackbar.message}</Alert>
            </Snackbar>

            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <Typography variant="h4" fontWeight={900} color="primary" sx={{ letterSpacing: -1 }}>
                        QUẢN LÝ NGƯỜI DÙNG
                    </Typography>
                    <Typography variant="body2" color="text.secondary">Danh sách tài khoản khách hàng và quản trị viên</Typography>
                </motion.div>
                <Button variant="outlined" startIcon={<Refresh />} onClick={fetchUsers} sx={{ borderRadius: 2 }}>Làm mới</Button>
            </Box>

            {/* Bảng User */}
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 4, border: '1px solid #eee', overflow: 'hidden' }}>
                {loading && <LinearProgress />}
                <Table>
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Người dùng</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Vai trò</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Hành động</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <AnimatePresence>
                            {users.map((user, index) => (
                                <TableRow 
                                    component={motion.tr}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    key={user.userId} hover
                                >
                                    <TableCell><Typography variant="caption" fontWeight="bold">#{user.userId}</Typography></TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar 
                                                src={`${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/public/users/image/${user.image}`} 
                                                sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}
                                            >
                                                {user.firstName ? user.firstName[0].toUpperCase() : <Person />}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="subtitle2" fontWeight="bold">{user.firstName} {user.lastName}</Typography>
                                                <Typography variant="caption" color="text.secondary">Thành viên</Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <Email fontSize="inherit" color="disabled" />
                                            <Typography variant="body2">{user.email}</Typography>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            icon={<VerifiedUser fontSize="small" />} 
                                            label="Customer" 
                                            size="small" variant="outlined" color="info" 
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            <Tooltip title="Lịch sử mua hàng">
                                                <IconButton color="info" onClick={() => handleViewHistory(user)} sx={{ bgcolor: '#f0f9ff' }}>
                                                    <History fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Xóa tài khoản">
                                                <IconButton color="error" onClick={() => { setDeleteId(user.userId); setOpenConfirm(true); }} sx={{ bgcolor: '#fff1f2' }}>
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </TableContainer>

            <Box display="flex" justifyContent="center" mt={4}>
                <Pagination count={totalPages} page={page + 1} onChange={(e, v) => setPage(v - 1)} color="primary" />
            </Box>

            {/* --- DIALOG: LỊCH SỬ ĐƠN HÀNG --- */}
            <Dialog open={openHistory} onClose={() => setOpenHistory(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#f8fafc' }}>
                    <History color="primary" />
                    <Typography variant="h6" fontWeight="bold">Lịch sử đơn hàng: {selectedUser?.firstName}</Typography>
                </DialogTitle>
                <DialogContent dividers>
                    {historyLoading ? <LinearProgress /> : (
                        userOrders.length > 0 ? (
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Mã Đơn</TableCell>
                                            <TableCell>Ngày Đặt</TableCell>
                                            <TableCell>Sản phẩm</TableCell>
                                            <TableCell align="right">Tổng Tiền</TableCell>
                                            <TableCell align="center">Trạng Thái</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {userOrders.map((order) => (
                                            <TableRow key={order.orderId} hover>
                                                <TableCell>#{order.orderId}</TableCell>
                                                <TableCell>{new Date(order.orderDate).toLocaleDateString('vi-VN')}</TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {order.orderItems?.length} sản phẩm
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>{formatCurrency(order.totalAmount)}</TableCell>
                                                <TableCell align="center">
                                                    <Chip label={order.orderStatus} size="small" variant="outlined" />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (
                            <Box sx={{ py: 5, textAlign: 'center' }}>
                                <ShoppingBag sx={{ fontSize: 50, color: 'text.disabled', mb: 1 }} />
                                <Typography color="text.secondary">Người dùng này chưa có đơn hàng nào.</Typography>
                            </Box>
                        )
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenHistory(false)}>Đóng</Button>
                </DialogActions>
            </Dialog>

            {/* --- DIALOG: XÁC NHẬN XÓA --- */}
            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle sx={{ color: 'error.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ErrorOutline /> Xác nhận xóa người dùng?
                </DialogTitle>
                <DialogContent>
                    Hành động này sẽ xóa vĩnh viễn tài khoản người dùng khỏi hệ thống. Bạn có chắc chắn không?
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenConfirm(false)}>Hủy bỏ</Button>
                    <Button onClick={handleDeleteUser} variant="contained" color="error">Đồng ý xóa</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default UserList;