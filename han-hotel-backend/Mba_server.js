/**
 * ============================================
 *  HAN HOTEL - BACKEND SERVER (Node.js + Express)
 *  File: Mba_server.js
 *  Port: 3000
 *  
 *  Phuc vu API + serve frontend.
 *  Truy cap http://localhost:3000 de xem trang chu
 * ============================================
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== SERVE FRONTEND ====================
const frontendPath = path.join(__dirname, '../han-hotel-frontend');
app.use(express.static(frontendPath));

// Redirect / to trang chu khach hang
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'khach-hang/Ntd_index.html'));
});

// Neu truy cap /admin -> trang quan tri
app.get('/admin', (req, res) => {
    res.sendFile(path.join(frontendPath, 'quan-tri/Blqh_dang-nhap.html'));
});

// Catch-all: /Ntd_*.html -> khach-hang/Ntd_*.html
app.get(/^\/(Ntd_[\w-]+\.html)$/, (req, res) => {
    var filename = req.params[0];
    res.sendFile(path.join(frontendPath, 'khach-hang', filename), function (err) {
        if (err) res.status(404).send('File khong ton tai: ' + filename);
    });
});

// Catch-all: /Blqh_*.html -> quan-tri/Blqh_*.html
app.get(/^\/(Blqh_[\w-]+\.html)$/, (req, res) => {
    var filename = req.params[0];
    res.sendFile(path.join(frontendPath, 'quan-tri', filename), function (err) {
        if (err) res.status(404).send('File khong ton tai: ' + filename);
    });
});

// ==================== API ROUTES ====================
const authRoutes = require('./routes/Mba_auth');
const phongRoutes = require('./routes/Mba_phong');
const loaiPhongRoutes = require('./routes/Mba_loai-phong');
const datPhongRoutes = require('./routes/Mba_dat-phong');
const khachHangRoutes = require('./routes/Mba_khach-hang');
const nhanVienRoutes = require('./routes/Mba_nhan-vien');
const dichVuRoutes = require('./routes/Mba_dich-vu');
const khuyenMaiRoutes = require('./routes/Mba_khuyen-mai');
const hoaDonRoutes = require('./routes/Mba_hoa-don');
const danhGiaRoutes = require('./routes/Mba_danh-gia');
const dashboardRoutes = require('./routes/Mba_dashboard');

app.use('/api/auth', authRoutes);
app.use('/api/phong', phongRoutes);
app.use('/api/loai-phong', loaiPhongRoutes);
app.use('/api/dat-phong', datPhongRoutes);
app.use('/api/khach-hang', khachHangRoutes);
app.use('/api/nhan-vien', nhanVienRoutes);
app.use('/api/dich-vu', dichVuRoutes);
app.use('/api/khuyen-mai', khuyenMaiRoutes);
app.use('/api/hoa-don', hoaDonRoutes);
app.use('/api/danh-gia', danhGiaRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ==================== API THONG TIN HE THONG ====================
app.get('/api/info', (req, res) => {
    res.json({
        name: 'HAN Hotel API',
        version: '1.0.0',
        description: 'Backend API cho he thong quan ly khach san HAN Hotel',
        author: 'Mai Binh An - 2310900001',
        endpoints: [
            'POST   /api/auth/dang-nhap      - Dang nhap',
            'POST   /api/auth/dang-ky         - Dang ky',
            'GET    /api/auth/me              - Thong tin tai khoan',
            'GET    /api/phong                - Danh sach phong',
            'GET    /api/phong/:id            - Chi tiet phong',
            'POST   /api/phong                - Them phong',
            'PUT    /api/phong/:id            - Cap nhat phong',
            'DELETE /api/phong/:id            - Xoa phong',
            'GET    /api/loai-phong           - Danh sach loai phong',
            'GET    /api/dat-phong            - Danh sach dat phong',
            'POST   /api/dat-phong            - Dat phong moi',
            'PUT    /api/dat-phong/:id/trang-thai - Cap nhat trang thai',
            'GET    /api/khach-hang           - Danh sach khach hang',
            'GET    /api/nhan-vien            - Danh sach nhan vien',
            'GET    /api/dich-vu              - Danh sach dich vu',
            'GET    /api/khuyen-mai           - Danh sach khuyen mai',
            'GET    /api/khuyen-mai/kiem-tra/:code - Kiem tra ma khuyen mai',
            'GET    /api/hoa-don              - Danh sach hoa don',
            'POST   /api/hoa-don              - Lap hoa don',
            'GET    /api/danh-gia             - Danh sach danh gia',
            'POST   /api/danh-gia             - Them danh gia',
            'GET    /api/dashboard/stats      - Thong ke dashboard'
        ]
    });
});

// ==================== ERROR HANDLER ====================
// 404 cho API
app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: 'API khong ton tai.' });
});

// 404 cho frontend -> tra ve trang chu
app.use((req, res) => {
    res.sendFile(path.join(frontendPath, 'khach-hang/Ntd_index.html'));
});

app.use((err, req, res, next) => {
    console.error('Loi server:', err);
    res.status(500).json({ success: false, message: 'Loi server noi bo.' });
});

// ==================== KHOI DONG SERVER ====================
app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║    HAN HOTEL - BACKEND SERVER            ║');
    console.log('║    Express + SQL Server                   ║');
    console.log('╠══════════════════════════════════════════╣');
    console.log('║    Trang chu:  http://localhost:' + PORT + '/          ║');
    console.log('║    API:        http://localhost:' + PORT + '/api/info  ║');
    console.log('║    Admin:      http://localhost:' + PORT + '/admin     ║');
    console.log('╚══════════════════════════════════════════╝');
    console.log('');
});
