/**
 * ROUTE: XAC THUC (Dang nhap / Dang ky)
 * File: routes/auth.js
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../config/Mba_db');
const { generateToken, authMiddleware } = require('../middleware/Mba_auth');

// ==================== DANG NHAP ====================
router.post('/dang-nhap', async (req, res) => {
    try {
        const { TenDangNhap, MatKhau } = req.body;

        if (!TenDangNhap || !MatKhau) {
            return res.status(400).json({
                success: false,
                message: 'Vui long nhap day du ten dang nhap va mat khau.'
            });
        }

        // Tim tai khoan theo ten dang nhap
        const users = await db.queryWithParams(`
            SELECT tk.*, vt.TenVaiTro
            FROM TaiKhoan tk
            JOIN VaiTro vt ON tk.MaVaiTro = vt.MaVaiTro
            WHERE tk.TenDangNhap = @TenDangNhap AND tk.TrangThai = N'Hoạt động'
        `, { TenDangNhap });

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Ten dang nhap hoac mat khau khong dung.'
            });
        }

        const user = users[0];

        // Kiem tra mat khau
        const isMatch = await bcrypt.compare(MatKhau, user.MatKhau);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Ten dang nhap hoac mat khau khong dung.'
            });
        }

        // Lay thong tin bo sung
        let userInfo = null;
        if (user.MaVaiTro === 1 || user.MaVaiTro === 2) {
            // Admin / Nhan vien - tim nhan vien
            const staff = await db.queryWithParams(
                'SELECT * FROM NhanVien WHERE MaTaiKhoan = @MaTaiKhoan',
                { MaTaiKhoan: user.MaTaiKhoan }
            );
            if (staff.length > 0) userInfo = staff[0];
        } else {
            // Khach hang - tim khach hang
            const customer = await db.queryWithParams(
                'SELECT * FROM KhachHang WHERE MaTaiKhoan = @MaTaiKhoan',
                { MaTaiKhoan: user.MaTaiKhoan }
            );
            if (customer.length > 0) userInfo = customer[0];
        }

        // Tao token
        const token = generateToken({
            MaTaiKhoan: user.MaTaiKhoan,
            TenDangNhap: user.TenDangNhap,
            MaVaiTro: user.MaVaiTro,
            TenVaiTro: user.TenVaiTro
        });

        res.json({
            success: true,
            message: 'Dang nhap thanh cong!',
            data: {
                token,
                user: {
                    MaTaiKhoan: user.MaTaiKhoan,
                    TenDangNhap: user.TenDangNhap,
                    MaVaiTro: user.MaVaiTro,
                    TenVaiTro: user.TenVaiTro,
                    userInfo
                }
            }
        });

    } catch (err) {
        console.error('Loi dang nhap:', err);
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== DANG KY ====================
router.post('/dang-ky', async (req, res) => {
    try {
        const { HoTen, CMND_CCCD, SoDienThoai, Email, TenDangNhap, MatKhau } = req.body;

        if (!HoTen || !SoDienThoai || !Email || !TenDangNhap || !MatKhau) {
            return res.status(400).json({
                success: false,
                message: 'Vui long nhap day du thong tin.'
            });
        }

        // Kiem tra ten dang nhap da ton tai chua
        const existingUser = await db.queryWithParams(
            'SELECT * FROM TaiKhoan WHERE TenDangNhap = @TenDangNhap',
            { TenDangNhap }
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Ten dang nhap da ton tai. Vui long chen ten khac.'
            });
        }

        // Hash mat khau
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(MatKhau, salt);

        // Tao tai khoan (MaVaiTro = 2 la Khach hang)
        const accountResult = await db.execute(`
            INSERT INTO TaiKhoan (TenDangNhap, MatKhau, MaVaiTro, TrangThai)
            VALUES (@TenDangNhap, @MatKhau, 2, N'Hoạt động');
            SELECT SCOPE_IDENTITY() AS MaTaiKhoan;
        `, { TenDangNhap, MatKhau: hashedPassword });

        const newMaTaiKhoan = accountResult.recordset[0].MaTaiKhoan;

        // Tao khach hang (luon gan MaTaiKhoan ngay trong INSERT)
        await db.execute(`
            INSERT INTO KhachHang (HoTen, CMND_CCCD, SoDienThoai, Email, DiaChi, MaTaiKhoan)
            VALUES (@HoTen, @CMND_CCCD, @SoDienThoai, @Email, @DiaChi, @MaTaiKhoan)
        `, { HoTen, CMND_CCCD: CMND_CCCD || null, SoDienThoai, Email, DiaChi: '', MaTaiKhoan: newMaTaiKhoan });

        res.status(201).json({
            success: true,
            message: 'Dang ky thanh cong! Ban co the dang nhap ngay.'
        });

    } catch (err) {
        console.error('Loi dang ky:', err);
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THONG TIN TAI KHOAN ====================
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const users = await db.queryWithParams(`
            SELECT tk.*, vt.TenVaiTro
            FROM TaiKhoan tk JOIN VaiTro vt ON tk.MaVaiTro = vt.MaVaiTro
            WHERE tk.MaTaiKhoan = @MaTaiKhoan
        `, { MaTaiKhoan: req.user.MaTaiKhoan });

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'Khong tim thay tai khoan.' });
        }

        const user = users[0];
        let userInfo = null;

        if (user.MaVaiTro === 1 || user.MaVaiTro === 2) {
            const staff = await db.queryWithParams('SELECT * FROM NhanVien WHERE MaTaiKhoan = @MaTaiKhoan', { MaTaiKhoan: user.MaTaiKhoan });
            if (staff.length > 0) userInfo = staff[0];
        } else {
            const customer = await db.queryWithParams('SELECT * FROM KhachHang WHERE MaTaiKhoan = @MaTaiKhoan', { MaTaiKhoan: user.MaTaiKhoan });
            if (customer.length > 0) userInfo = customer[0];
        }

        res.json({
            success: true,
            data: { user, userInfo }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
