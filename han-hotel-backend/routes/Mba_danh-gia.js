/**
 * ROUTE: QUAN LY DANH GIA
 * File: routes/danh-gia.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH DANH GIA ====================
router.get('/', async (req, res) => {
    try {
        const { MaPhong, MaKhachHang } = req.query;

        let sql = `
            SELECT dg.*, kh.HoTen AS TenKhachHang, p.SoPhong
            FROM DanhGia dg
            JOIN KhachHang kh ON dg.MaKhachHang = kh.MaKhachHang
            JOIN Phong p ON dg.MaPhong = p.MaPhong
            WHERE 1=1
        `;
        const params = {};

        if (MaPhong) {
            sql += ' AND dg.MaPhong = @MaPhong';
            params.MaPhong = parseInt(MaPhong);
        }
        if (MaKhachHang) {
            sql += ' AND dg.MaKhachHang = @MaKhachHang';
            params.MaKhachHang = parseInt(MaKhachHang);
        }

        sql += ' ORDER BY dg.NgayDanhGia DESC';
        const data = await db.queryWithParams(sql, params);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM DANH GIA ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { MaKhachHang, MaPhong, DiemSo, NoiDung } = req.body;

        if (!MaKhachHang || !MaPhong || !DiemSo) {
            return res.status(400).json({ success: false, message: 'Vui long nhap day du thong tin.' });
        }

        if (DiemSo < 1 || DiemSo > 5) {
            return res.status(400).json({ success: false, message: 'Diem so tu 1 den 5.' });
        }

        await db.execute(`
            INSERT INTO DanhGia (MaKhachHang, MaPhong, DiemSo, NoiDung)
            VALUES (@MaKhachHang, @MaPhong, @DiemSo, @NoiDung)
        `, { MaKhachHang, MaPhong, DiemSo, NoiDung: NoiDung || '' });

        res.status(201).json({ success: true, message: 'Cam on ban da danh gia!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA DANH GIA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM DanhGia WHERE MaDanhGia = @MaDanhGia', { MaDanhGia: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa danh gia thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
