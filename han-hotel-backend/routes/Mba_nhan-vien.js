/**
 * ROUTE: QUAN LY NHAN VIEN
 * File: routes/nhan-vien.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH NHAN VIEN ====================
router.get('/', async (req, res) => {
    try {
        const { keyword, ChucVu } = req.query;
        let sql = `
            SELECT nv.*, vt.TenVaiTro
            FROM NhanVien nv
            LEFT JOIN TaiKhoan tk ON nv.MaTaiKhoan = tk.MaTaiKhoan
            LEFT JOIN VaiTro vt ON tk.MaVaiTro = vt.MaVaiTro
            WHERE 1=1
        `;
        const params = {};
        if (keyword) {
            sql += ' AND (nv.HoTen LIKE @keyword OR nv.Email LIKE @keyword)';
            params.keyword = '%' + keyword + '%';
        }
        if (ChucVu) {
            sql += ' AND nv.ChucVu = @ChucVu';
            params.ChucVu = ChucVu;
        }
        sql += ' ORDER BY nv.MaNhanVien';
        const data = await db.queryWithParams(sql, params);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET ====================
router.get('/:id', async (req, res) => {
    try {
        const data = await db.queryWithParams(`
            SELECT nv.*, vt.TenVaiTro
            FROM NhanVien nv
            LEFT JOIN TaiKhoan tk ON nv.MaTaiKhoan = tk.MaTaiKhoan
            LEFT JOIN VaiTro vt ON tk.MaVaiTro = vt.MaVaiTro
            WHERE nv.MaNhanVien = @MaNhanVien
        `, { MaNhanVien: parseInt(req.params.id) });
        if (data.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });
        res.json({ success: true, data: data[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM NHAN VIEN ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong } = req.body;
        if (!HoTen || !ChucVu) {
            return res.status(400).json({ success: false, message: 'Vui long nhap ho ten va chuc vu.' });
        }
        await db.execute(`
            INSERT INTO NhanVien (HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong)
            VALUES (@HoTen, @NgaySinh, @GioiTinh, @SoDienThoai, @Email, @DiaChi, @ChucVu, @Luong)
        `, { HoTen, NgaySinh: NgaySinh || null, GioiTinh: GioiTinh || 'Nam', SoDienThoai: SoDienThoai || '', Email: Email || '', DiaChi: DiaChi || '', ChucVu, Luong: Luong || 0 });
        res.status(201).json({ success: true, message: 'Them nhan vien thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong } = req.body;
        await db.execute(`
            UPDATE NhanVien SET HoTen=@HoTen, NgaySinh=@NgaySinh, GioiTinh=@GioiTinh,
                SoDienThoai=@SoDienThoai, Email=@Email, DiaChi=@DiaChi, ChucVu=@ChucVu, Luong=@Luong
            WHERE MaNhanVien=@MaNhanVien
        `, { MaNhanVien: parseInt(req.params.id), HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong });
        res.json({ success: true, message: 'Cap nhat thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM NhanVien WHERE MaNhanVien=@MaNhanVien', { MaNhanVien: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
