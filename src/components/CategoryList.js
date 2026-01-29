import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
    Container, Typography, TextField, Button, Table, TableBody, 
    TableCell, TableContainer, TableHead, TableRow, Paper, 
    IconButton, Stack, Dialog, DialogTitle, DialogContent, 
    DialogActions, InputAdornment, Tooltip, Avatar, Box,
    TablePagination // 🔥 1. Thêm import TablePagination
} from '@mui/material';
import { 
    Search, Add, Edit, Delete, Save, CloudUpload, Image as ImageIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// URL gốc để lấy ảnh từ Backend
const IMAGE_BASE_URL = "http://localhost:8080/api/public/categories/image/";

const CategoryList = () => {
    const [categories, setCategories] = useState([]);
    const [filteredCategories, setFilteredCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    
    // --- PHÂN TRANG STATE ---
    const [page, setPage] = useState(0); // Trang hiện tại (bắt đầu từ 0)
    const [rowsPerPage, setRowsPerPage] = useState(5); // 🔥 Mặc định 5 mục/trang
    
    // Dialog State
    const [openDialog, setOpenDialog] = useState(false);
    const [currentCategory, setCurrentCategory] = useState({ id: null, name: '', image: '' });
    
    // State xử lý ảnh
    const [selectedImage, setSelectedImage] = useState(null); 
    const [previewImage, setPreviewImage] = useState(null); 

    const [isEdit, setIsEdit] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    // --- LOAD DATA ---
    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            // Lưu ý: Lấy toàn bộ dữ liệu về rồi phân trang tại React
            const data = await api.getAllCategories();
            let list = [];
            
            // Xử lý các format trả về khác nhau của Spring Boot (Page, List, HATEOAS)
            if (data._embedded) {
                list = data._embedded.categoryList || data._embedded.categoryDtoList || [];
            } else if (Array.isArray(data)) {
                list = data;
            } else if (data.content) { 
                list = data.content;
            }
            
            // Map dữ liệu
            const formattedList = list.map(item => ({
                id: item.categoryId, 
                name: item.categoryName, 
                image: item.image || item.categoryImage 
            }));

            setCategories(formattedList);
            setFilteredCategories(formattedList);
        } catch (error) { 
            console.error("Lỗi tải danh mục", error); 
            setCategories([]);
            setFilteredCategories([]);
        }
    };

    // --- SEARCH ---
    const handleSearch = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchTerm(keyword);
        
        const safeCategories = Array.isArray(categories) ? categories : [];
        const filtered = safeCategories.filter(c => c.name && c.name.toLowerCase().includes(keyword));
        
        setFilteredCategories(filtered);
        setPage(0); // 🔥 Quan trọng: Reset về trang 1 khi tìm kiếm
    };

    // --- XỬ LÝ PHÂN TRANG ---
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // Reset về trang đầu khi đổi số lượng hiển thị
    };

    // --- XỬ LÝ ẢNH ---
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    // --- DIALOG ---
    const handleOpenDialog = (category = null) => {
        if (category) {
            setIsEdit(true);
            setCurrentCategory(category);
            if (category.image && category.image !== 'default.png') {
                setPreviewImage(IMAGE_BASE_URL + category.image);
            } else {
                setPreviewImage(null);
            }
        } else {
            setIsEdit(false);
            setCurrentCategory({ name: '', image: '' });
            setPreviewImage(null);
        }
        setSelectedImage(null);
        setOpenDialog(true);
    };

    // --- SAVE ---
    const handleSave = async () => {
        if (!currentCategory.name.trim()) return alert("Tên danh mục không được để trống!");
        
        try {
            const formData = new FormData();
            formData.append('categoryName', currentCategory.name);
            
            if (selectedImage) {
                formData.append('image', selectedImage);
            }

            if (isEdit) {
                await api.updateCategory(currentCategory.id, formData);
            } else {
                await api.createCategory(formData);
            }
            
            setOpenDialog(false);
            loadCategories();
        } catch (error) { 
            console.error(error);
            alert("Lỗi khi lưu danh mục! " + (error.response?.data?.message || error.message)); 
        }
    };

    // --- DELETE ---
    const handleDelete = async () => {
        try {
            await api.deleteCategory(deleteId);
            setOpenConfirm(false);
            loadCategories();
        } catch (error) { alert("Không thể xóa danh mục đang chứa sản phẩm!"); }
    };

    const rowAnim = { hidden: { y: 10, opacity: 0 }, visible: { y: 0, opacity: 1 } };

    return (
        <Container maxWidth="md" sx={{ py: 4, minHeight: '100vh', fontFamily: 'Roboto, sans-serif' }}>
            
            {/* HEADER */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #FF9966 30%, #FF5E62 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    QUẢN LÝ DANH MỤC
                </Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}
                    sx={{ borderRadius: '20px', background: 'linear-gradient(45deg, #FF9966 30%, #FF5E62 90%)', boxShadow: '0 4px 10px rgba(255, 94, 98, .3)' }}>
                    Thêm Danh Mục
                </Button>
            </Stack>

            {/* SEARCH */}
            <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid #eee' }}>
                <TextField 
                    fullWidth 
                    placeholder="Tìm kiếm danh mục..." 
                    variant="standard"
                    value={searchTerm}
                    onChange={handleSearch}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                        disableUnderline: true
                    }}
                />
            </Paper>

            {/* TABLE */}
            <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Table>
                    <TableHead sx={{ bgcolor: '#FFF0F0' }}>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', color: '#D64545' }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: '#D64545' }}>HÌNH ẢNH</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: '#D64545' }}>TÊN DANH MỤC</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 'bold', color: '#D64545' }}>THAO TÁC</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <AnimatePresence>
                            {/* 🔥 LOGIC PHÂN TRANG: Cắt mảng filteredCategories dựa trên page và rowsPerPage */}
                            {Array.isArray(filteredCategories) && filteredCategories
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((cat, index) => (
                                    <TableRow key={cat.id} component={motion.tr} variants={rowAnim} initial="hidden" animate="visible" transition={{ delay: index * 0.05 }} hover>
                                        <TableCell>{cat.id}</TableCell>
                                        
                                        <TableCell>
                                            <Avatar 
                                                src={cat.image ? IMAGE_BASE_URL + cat.image : ''} 
                                                alt={cat.name}
                                                variant="rounded"
                                                sx={{ width: 50, height: 50, bgcolor: '#eee' }}
                                            >
                                                <ImageIcon />
                                            </Avatar>
                                        </TableCell>

                                        <TableCell>
                                            <Typography fontWeight="500">{cat.name}</Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Sửa"><IconButton color="primary" onClick={() => handleOpenDialog(cat)}><Edit /></IconButton></Tooltip>
                                            <Tooltip title="Xóa"><IconButton color="error" onClick={() => { setDeleteId(cat.id); setOpenConfirm(true); }}><Delete /></IconButton></Tooltip>
                                        </TableCell>
                                    </TableRow>
                            ))}
                        </AnimatePresence>
                        {(!filteredCategories || filteredCategories.length === 0) && (
                            <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3 }}>Không tìm thấy danh mục</TableCell></TableRow>
                        )}
                        
                        {/* Hàng trống để giữ chiều cao bảng ổn định nếu trang cuối ít item (Tùy chọn) */}
                        {filteredCategories.length > 0 && (rowsPerPage - Math.min(rowsPerPage, filteredCategories.length - page * rowsPerPage)) > 0 && (
                            <TableRow style={{ height: 73 * (rowsPerPage - Math.min(rowsPerPage, filteredCategories.length - page * rowsPerPage)) }}>
                                <TableCell colSpan={4} />
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                
                {/* 🔥 COMPONENT PHÂN TRANG */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]} // Các tùy chọn số lượng item
                    component="div"
                    count={filteredCategories.length} // Tổng số item (sau khi search)
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Số hàng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}–${to} của ${count !== -1 ? count : `nhiều hơn ${to}`}`}
                />
            </TableContainer>

            {/* --- CÁC DIALOG (Thêm/Sửa/Xóa) GIỮ NGUYÊN --- */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="xs">
                <DialogTitle sx={{ fontWeight: 'bold' }}>{isEdit ? "Sửa Danh Mục" : "Thêm Danh Mục Mới"}</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField 
                            autoFocus margin="dense" label="Tên danh mục" fullWidth variant="outlined"
                            value={currentCategory.name}
                            onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                        />
                        <Box sx={{ border: '1px dashed #ccc', p: 2, borderRadius: 2, textAlign: 'center' }}>
                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="upload-button-file"
                                type="file"
                                onChange={handleImageChange}
                            />
                            <label htmlFor="upload-button-file">
                                <Button variant="outlined" component="span" startIcon={<CloudUpload />}>
                                    {isEdit ? "Đổi Ảnh Khác" : "Chọn Ảnh"}
                                </Button>
                            </label>
                            {previewImage && (
                                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <Typography variant="caption" sx={{ mb: 1 }}>Xem trước:</Typography>
                                    <Avatar src={previewImage} variant="rounded" sx={{ width: 120, height: 120, boxShadow: 3, objectFit: 'cover' }} />
                                </Box>
                            )}
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenDialog(false)} color="inherit">Hủy</Button>
                    <Button onClick={handleSave} variant="contained" color="warning" startIcon={<Save />}>Lưu</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle>Xác nhận xóa?</DialogTitle>
                <DialogContent>Bạn có chắc chắn muốn xóa danh mục này?</DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenConfirm(false)}>Hủy</Button>
                    <Button onClick={handleDelete} variant="contained" color="error">Xóa</Button>
                </DialogActions>
            </Dialog>

        </Container>
    );
};

export default CategoryList;