import React, { useEffect, useState, useCallback, useRef } from 'react';
import api from '../services/api';
import { 
    Container, Typography, TextField, Button, Table, TableBody, 
    TableCell, TableContainer, TableHead, TableRow, Paper, 
    IconButton, Chip, Stack, MenuItem, Dialog, DialogTitle, 
    DialogContent, DialogActions, Tooltip, InputAdornment, Grid,
    Pagination, Avatar, Box, LinearProgress, Snackbar, Alert, Divider, Card, CardContent
} from '@mui/material';
import { 
    Search, Refresh, BarChart, Add as AddIcon, Edit, Delete, 
    Save, FilterList, CloudUpload, Inventory, LocalOffer, 
    Category as CategoryIcon, ErrorOutline
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const ProductList = () => {
    // --- 1. QUẢN LÝ TRẠNG THÁI DỮ LIỆU ---
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(0);
    
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const [filter, setFilter] = useState({
        keyword: '',
        minPrice: '',
        maxPrice: '',
        categoryId: '',
        pageNumber: 0,
        pageSize: 5,
        sortBy: 'productId',
        sortOrder: 'desc'
    });

    // --- 2. TRẠNG THÁI FORM (THÊM/SỬA) ---
    const [openDialog, setOpenDialog] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null); 
    const [previewUrl, setPreviewUrl] = useState(null);
    const [currentProduct, setCurrentProduct] = useState({ 
        productId: null, productName: '', price: '', discount: 0, quantity: '', 
        description: '', categoryId: '', imageUrl: '' 
    });

    // --- 3. TRẠNG THÁI XÓA ---
    const [deleteId, setDeleteId] = useState(null);
    const [openConfirm, setOpenConfirm] = useState(false);

    // --- 4. CÁC HÀM XỬ LÝ LOGIC ---
    const showMessage = (msg, sev = 'success') => {
        setSnackbar({ open: true, message: msg, severity: sev });
    };

    const loadCategories = useCallback(async () => {
        try {
            const data = await api.getAllCategories();
            // Xử lý bóc tách category từ _embedded hoặc content
            let list = data?._embedded?.categoryDTOList || data?._embedded?.categoryDtoList || data?.content || (Array.isArray(data) ? data : []);
            setCategories(list);
        } catch (error) {
            console.error("Lỗi danh mục:", error);
        }
    }, []);

    const abortControllerRef = useRef(null);
    const fetchProducts = useCallback(async () => {
        if (abortControllerRef.current) abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();

        setLoading(true);
        try {
            let data;
            // Nếu có keyword hoặc filter thì gọi search, ngược lại gọi get mặc định
            if (filter.keyword || filter.minPrice || filter.maxPrice || filter.categoryId) {
                data = await api.searchProducts(filter, { signal: abortControllerRef.current.signal });
            } else {
                data = await api.getProducts(filter.pageNumber, filter.pageSize, filter.sortBy, filter.sortOrder);
            }

            // BÓC TÁCH DỮ LIỆU TỪ _embedded.productDTOList (Dành cho Spring HATEOAS)
            const list = data?._embedded?.productDTOList || data?.content || (Array.isArray(data) ? data : []);
            setProducts(list);
            
            // Cập nhật tổng số trang từ object page của Spring hoặc tính toán sơ bộ
            if (data?.page) {
                setTotalPages(data.page.totalPages);
            } else {
                setTotalPages(data.totalPages || (list.length > 0 ? 1 : 0));
            }
        } catch (error) {
            if (error.name !== 'CanceledError') {
                console.error("Lỗi tải sản phẩm:", error);
                showMessage("Lỗi kết nối máy chủ", "error");
            }
        } finally {
            setLoading(false);
        }
    }, [filter]);

    // --- 5. VÒNG ĐỜI COMPONENT ---
    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // --- 6. XỬ LÝ SỰ KIỆN UI ---
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setFilter(prev => ({ ...prev, pageNumber: 0 }));
    };

    const handleRefresh = () => {
        setFilter({
            keyword: '', minPrice: '', maxPrice: '', categoryId: '',
            pageNumber: 0, pageSize: 5, sortBy: 'productId', sortOrder: 'desc'
        });
        setPreviewUrl(null);
    };

    const handleOpenDialog = (product = null) => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (product) {
            setIsEdit(true);
            setCurrentProduct({
                productId: product.productId,
                productName: product.productName,
                price: product.price,
                discount: product.discount || 0,
                quantity: product.quantity,
                description: product.description || '',
                categoryId: product.categoryId || '',
                imageUrl: product.image
            });
        } else {
            setIsEdit(false);
            setCurrentProduct({ 
                productId: null, productName: '', price: '', discount: 0, 
                quantity: '', description: '', categoryId: '', imageUrl: '' 
            });
        }
        setOpenDialog(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSaveProduct = async () => {
        if (!currentProduct.productName || !currentProduct.price) {
            return showMessage("Vui lòng điền đủ Tên và Giá", "warning");
        }

        const formData = new FormData();
        formData.append('productName', currentProduct.productName);
        formData.append('price', currentProduct.price);
        formData.append('quantity', currentProduct.quantity || 0);
        formData.append('description', currentProduct.description || '');
        formData.append('discount', currentProduct.discount || 0); 
        
        if (currentProduct.categoryId) formData.append('categoryId', currentProduct.categoryId);
        if (selectedFile) formData.append('image', selectedFile);

        try {
            if (isEdit) {
                await api.updateProduct(currentProduct.productId, formData);
                showMessage("Cập nhật thành công!");
            } else {
                await api.createProduct(formData);
                showMessage("Thêm mới thành công!");
            }
            setOpenDialog(false);
            fetchProducts();
        } catch (error) {
            showMessage("Lỗi khi lưu dữ liệu", "error");
        }
    };

    const handleConfirmDelete = async () => {
        try {
            await api.deleteProduct(deleteId);
            showMessage("Đã xóa sản phẩm");
            setOpenConfirm(false);
            fetchProducts();
        } catch (error) { 
            showMessage("Lỗi khi xóa", "error");
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontWeight={900} color="primary" sx={{ letterSpacing: -0.5 }}>
                        QUẢN LÝ KHO HÀNG
                    </Typography>
                    <Typography variant="body2" color="text.secondary">Hệ thống theo dõi sản phẩm và tồn kho thời gian thực</Typography>
                </Box>
                <Stack direction="row" spacing={2}>
                    <Button 
                        variant="outlined" 
                        startIcon={<BarChart />} 
                        onClick={async () => setStats(stats ? null : await api.getStats())}
                    > Thống Kê
                    </Button>
                    <Button 
                        variant="contained" 
                        startIcon={<AddIcon />} 
                        onClick={() => handleOpenDialog()}
                        sx={{ borderRadius: 2 }}
                    > Thêm Mới
                    </Button>
                </Stack>
            </Box>

            <AnimatePresence>
                {stats && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <Card sx={{ mb: 3, bgcolor: '#f0f7ff', borderLeft: '6px solid #1976d2' }}>
                            <CardContent>
                                <Typography variant="subtitle2" fontWeight="bold" mb={1}>Phân bổ sản phẩm:</Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                    {stats.map((s, i) => (
                                        <Chip key={i} icon={<Inventory fontSize="small" />} label={`${s.categoryName}: ${s.count}`} color="primary" variant="outlined" sx={{ bgcolor: 'white' }} />
                                    ))}
                                </Stack>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0', borderRadius: 3 }}>
                <form onSubmit={handleSearchSubmit}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={4}>
                            <TextField fullWidth label="Tìm sản phẩm..." size="small"
                                value={filter.keyword} onChange={(e) => setFilter({...filter, keyword: e.target.value})}
                                InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }}
                            />
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <TextField fullWidth type="number" label="Giá từ" size="small"
                                value={filter.minPrice} onChange={(e) => setFilter({...filter, minPrice: e.target.value})}
                            />
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <TextField fullWidth type="number" label="Đến giá" size="small"
                                value={filter.maxPrice} onChange={(e) => setFilter({...filter, maxPrice: e.target.value})}
                            />
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <TextField select fullWidth label="Danh mục" size="small"
                                value={filter.categoryId} onChange={(e) => setFilter({...filter, categoryId: e.target.value})}
                            >
                                <MenuItem value=""><em>Tất cả loại</em></MenuItem>
                                {categories.map(c => (
                                    <MenuItem key={c.categoryId || c.id} value={c.categoryId || c.id}>
                                        {c.categoryName || c.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <Stack direction="row" spacing={1}>
                                <Button fullWidth type="submit" variant="contained" startIcon={<FilterList />}>Lọc</Button>
                                <IconButton onClick={handleRefresh}><Refresh /></IconButton>
                            </Stack>
                        </Grid>
                    </Grid>
                </form>
            </Paper>

            <TableContainer component={Paper} elevation={4} sx={{ borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
                {loading && <LinearProgress sx={{ position: 'absolute', top: 0, width: '100%' }} />}
                <Table>
                    <TableHead sx={{ bgcolor: '#f8f9fa' }}>
                        <TableRow>
                            <TableCell width="80">Ảnh</TableCell>
                            <TableCell>Sản Phẩm</TableCell>
                            <TableCell>Giá Niêm Yết</TableCell>
                            <TableCell>Giảm Giá</TableCell>
                            <TableCell>Tồn Kho</TableCell>
                            <TableCell>Danh Mục</TableCell>
                            <TableCell align="right">Thao Tác</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {products.length > 0 ? products.map((row) => {
                            const specialPrice = row.price * (1 - (row.discount || 0) / 100);
                            return (
                                <TableRow key={row.productId} hover>
                                    <TableCell>
                                        <Avatar 
                                            src={row.image ? `${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/products/image/${row.image}` : ""} 
                                            variant="rounded" sx={{ width: 55, height: 55, border: '1px solid #eee' }}
                                        > <Inventory /> </Avatar>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="subtitle2" fontWeight="bold">{row.productName}</Typography>
                                        <Typography variant="caption" color="text.secondary">ID: {row.productId}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ textDecoration: row.discount > 0 ? 'line-through' : 'none', color: row.discount > 0 ? 'text.disabled' : 'text.primary' }}>
                                            {formatCurrency(row.price)}
                                        </Typography>
                                        {row.discount > 0 && (
                                            <Typography variant="body2" color="error.main" fontWeight="bold">
                                                {formatCurrency(specialPrice)}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {row.discount > 0 ? <Chip label={`-${row.discount}%`} size="small" color="error" /> : "-"}
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={row.quantity} size="small" color={row.quantity < 5 ? "warning" : "default"} variant="outlined" />
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={row.categoryName} size="small" variant="outlined" icon={<CategoryIcon fontSize="small" />} />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                            <IconButton color="primary" onClick={() => handleOpenDialog(row)}><Edit /></IconButton>
                                            <IconButton color="error" onClick={() => { setDeleteId(row.productId); setOpenConfirm(true); }}><Delete /></IconButton>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            );
                        }) : !loading && (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                    <ErrorOutline sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                                    <Typography color="text.secondary">Không tìm thấy sản phẩm nào</Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box display="flex" justifyContent="center" mt={4}>
                <Pagination 
                    count={totalPages} 
                    page={filter.pageNumber + 1} 
                    onChange={(e, value) => setFilter(prev => ({ ...prev, pageNumber: value - 1 }))} 
                    color="primary" size="large" showFirstButton showLastButton
                />
            </Box>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
                    {isEdit ? "CẬP NHẬT SẢN PHẨM" : "THÊM SẢN PHẨM MỚI"}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <Box sx={{ border: '2px dashed #ccc', borderRadius: 2, p: 2, textAlign: 'center' }}>
                                {(previewUrl || currentProduct.imageUrl) ? (
                                    <img 
                                        src={previewUrl || `${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/products/image/${currentProduct.imageUrl}`} 
                                        alt="Preview" style={{ width: '100%', maxHeight: 200, objectFit: 'contain', borderRadius: 8, marginBottom: 10 }} 
                                    />
                                ) : (
                                    <CloudUpload sx={{ fontSize: 50, color: 'text.disabled', mb: 2 }} />
                                )}
                                <Button variant="outlined" component="label" fullWidth>
                                    {selectedFile ? "Đổi ảnh" : "Chọn ảnh"}
                                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                                </Button>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <Stack spacing={2}>
                                <TextField label="Tên sản phẩm" fullWidth required value={currentProduct.productName} onChange={(e) => setCurrentProduct({...currentProduct, productName: e.target.value})} />
                                <Grid container spacing={2}>
                                    <Grid item xs={4}><TextField label="Giá gốc" type="number" fullWidth required value={currentProduct.price} onChange={(e) => setCurrentProduct({...currentProduct, price: e.target.value})} /></Grid>
                                    <Grid item xs={4}><TextField label="Giảm giá (%)" type="number" fullWidth value={currentProduct.discount} onChange={(e) => setCurrentProduct({...currentProduct, discount: e.target.value})} /></Grid>
                                    <Grid item xs={4}><TextField label="Số lượng" type="number" fullWidth value={currentProduct.quantity} onChange={(e) => setCurrentProduct({...currentProduct, quantity: e.target.value})} /></Grid>
                                </Grid>
                                <TextField select label="Danh mục" fullWidth value={currentProduct.categoryId} onChange={(e) => setCurrentProduct({...currentProduct, categoryId: e.target.value})}>
                                    <MenuItem value=""><em>-- Chọn loại --</em></MenuItem>
                                    {categories.map(c => <MenuItem key={c.categoryId || c.id} value={c.categoryId || c.id}>{c.categoryName || c.name}</MenuItem>)}
                                </TextField>
                                <TextField label="Mô tả" multiline rows={3} fullWidth value={currentProduct.description} onChange={(e) => setCurrentProduct({...currentProduct, description: e.target.value})} />
                            </Stack>
                        </Grid>
                    </Grid>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ p: 2, bgcolor: '#f8f9fa' }}>
                    <Button onClick={() => setOpenDialog(false)}>Đóng</Button>
                    <Button onClick={handleSaveProduct} variant="contained" startIcon={<Save />}>Lưu Lại</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle sx={{ color: 'error.main' }}>Xác nhận xóa?</DialogTitle>
                <DialogContent>Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa sản phẩm này?</DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenConfirm(false)}>Hủy</Button>
                    <Button onClick={handleConfirmDelete} variant="contained" color="error">Đồng ý xóa</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ProductList;