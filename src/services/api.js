import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080/api";

// --- CẤU HÌNH INTERCEPTOR ---
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) config.headers['Authorization'] = `Bearer ${token}`;
        return config;
    },
    (error) => Promise.reject(error)
);

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            if (window.location.pathname !== '/login') {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

const api = {
    // AUTH
    login: async (email, password) => {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        const response = await axios.post(`${BASE_URL}/login`, formData);
        return response.data;
    },

    // PRODUCTS
    // Lấy danh sách sản phẩm mặc định (Hỗ trợ cấu trúc HATEOAS)
    getProducts: async (page = 0, size = 5, sortBy = 'productId', sortOrder = 'desc') => {
        const response = await axios.get(`${BASE_URL}/products`, {
            params: { pageNumber: page, pageSize: size, sortBy, sortOrder }
        });
        return response.data;
    },

    // Tìm kiếm sản phẩm
    searchProducts: async (params, config = {}) => {
        const response = await axios.get(`${BASE_URL}/public/products/search`, { 
            params: params, 
            ...config 
        });
        return response.data;
    },

    createProduct: async (formData) => {
        const response = await axios.post(`${BASE_URL}/products`, formData);
        return response.data;
    },

    updateProduct: async (id, formData) => {
        const response = await axios.post(`${BASE_URL}/products/update/${id}`, formData);
        return response.data;
    },

    deleteProduct: async (id) => {
        await axios.delete(`${BASE_URL}/products/${id}`);
    },

    getProductById: async (id) => {
        const response = await axios.get(`${BASE_URL}/products/${id}`);
        return response.data;
    },

    // CATEGORIES
    getAllCategories: async (config = {}) => {
        const response = await axios.get(`${BASE_URL}/public/categories`, config);
        return response.data;
    },

    // STATS
    getStats: async () => {
        const response = await axios.get(`${BASE_URL}/admin/products/stats/categories`);
        return response.data;
    },
    // ORDERS MANAGEMENT (ADMIN)
getAllOrders: async (page = 0, size = 5, sortBy = 'orderId', sortOrder = 'desc') => {
        const response = await axios.get(`${BASE_URL}/admin/orders`, {
            params: { pageNumber: page, pageSize: size, sortBy, sortOrder }
        });
        // Trả về dữ liệu thô để Component tự bóc tách
        return response.data;
    },

    updateOrderStatus: async (email, orderId, status) => {
        const response = await axios.put(`${BASE_URL}/admin/users/${email}/orders/${orderId}/orderStatus/${status}`);
        return response.data;
    },

    // USER ORDERS (Dành cho chức năng tra cứu)
    getOrdersByUser: async (email) => {
        const response = await axios.get(`${BASE_URL}/public/users/${email}/orders`);
        return response.data;
    },
    // --- USERS MANAGEMENT (ADMIN) ---
    getUsers: async (page = 0, size = 5, sortBy = 'userId', sortOrder = 'asc') => {
        const response = await axios.get(`${BASE_URL}/admin/users`, {
            params: { pageNumber: page, pageSize: size, sortBy, sortOrder }
        });
        return response.data;
    },

    deleteUser: async (userId) => {
        const response = await axios.delete(`${BASE_URL}/admin/users/${userId}`);
        return response.data;
    },

    // Dùng hàm này để xem lịch sử đơn hàng của User dựa trên Email
    // Hàm này đã có ở phần trước, đảm bảo nó tồn tại trong file api.js của bạn
    getOrdersByUser: async (email) => {
        const response = await axios.get(`${BASE_URL}/public/users/${email}/orders`);
        return response.data;
    }
};

export default api;