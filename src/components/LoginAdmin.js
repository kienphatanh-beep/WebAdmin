import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Box, Button, TextField, Typography, Container, Paper, Alert, CircularProgress 
} from '@mui/material';
import api from '../services/api';

const LoginAdmin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await api.login(email, password);
            
            // data trả về: { "jwt-token": "...", "roles": ["ROLE_ADMIN"], ... }
            
            if (data['jwt-token']) {
                const roles = data['roles'] || [];

                // 🔥 KIỂM TRA QUYỀN ADMIN 🔥
                // Kiểm tra xem user có quyền 'ROLE_ADMIN' hoặc 'ADMIN' không
                if (roles.includes('ROLE_ADMIN') || roles.includes('ADMIN')) {
                    
                    localStorage.setItem('token', data['jwt-token']);
                    localStorage.setItem('userEmail', data['email']);
                    
                    // Lưu cờ đánh dấu đây là Admin để PrivateRoute kiểm tra
                    localStorage.setItem('userRole', 'ADMIN'); 
                    
                    navigate('/'); // Chuyển về Dashboard
                } else {
                    // Nếu đăng nhập đúng pass nhưng là User thường (ROLE_USER)
                    setError('Truy cập bị từ chối! Tài khoản của bạn không phải là Admin.');
                    // Không lưu token
                }
            } else {
                setError('Lỗi: Không nhận được Token xác thực.');
            }
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message); 
            } else {
                setError('Đăng nhập thất bại. Vui lòng kiểm tra kết nối.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container component="main" maxWidth="xs" sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Paper elevation={6} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', borderRadius: 2 }}>
                <Typography component="h1" variant="h5" fontWeight="bold" sx={{ mb: 1, color: '#1976d2' }}>
                    ADMIN PANEL
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Dành riêng cho Quản Trị Viên
                </Typography>

                {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleLogin} sx={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        label="Email"
                        autoComplete="email"
                        autoFocus
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        label="Mật khẩu"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{ mt: 3, mb: 2, py: 1.5 }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'ĐĂNG NHẬP'}
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default LoginAdmin;