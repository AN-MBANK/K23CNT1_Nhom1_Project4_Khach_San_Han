/**
 * ROUTE: QUAN LY PHONG
 * File: routes/phong.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH PHONG ====================
router.get('/', async (req, res) => {
    try {
        const { MaLoaiPhong, TrangThai, keyword } = req.query;

        let sql = `
            SELECT p.*, lp.TenLoaiPhong, lp.DonGia, lp.SoNguoiToiDa
            FROM Phong p
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            WHERE 1=1
        `;
        const params = {};

        if (MaLoaiPhong) {
            sql += ' AND p.MaLoaiPhong = @MaLoaiPhong';
            params.MaLoaiPhong = parseInt(MaLoaiPhong);
        }
        if (TrangThai) {
            sql += ' AND p.TrangThai = @TrangThai';
            params.TrangThai = TrangThai;
        }
        if (keyword) {
            sql += ' AND (p.SoPhong LIKE @keyword OR lp.TenLoaiPhong LIKE @keyword)';
            params.keyword = '%' + keyword + '%';
        }

        sql += ' ORDER BY p.Tang, p.SoPhong';

        const rooms = await db.queryWithParams(sql, params);
        res.json({ success: true, data: rooms });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET PHONG ====================
router.get('/:id', async (req, res) => {
    try {
        const rooms = await db.queryWithParams(`
            SELECT p.*, lp.TenLoaiPhong, lp.DonGia, lp.SoNguoiToiDa, lp.MoTa AS MoTaLoaiPhong
            FROM Phong p
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            WHERE p.MaPhong = @MaPhong
        `, { MaPhong: parseInt(req.params.id) });

        if (rooms.length === 0) {
            return res.status(404).json({ success: false, message: 'Khong tim thay phong.' });
        }

        // Lay danh gia cua phong
        const reviews = await db.queryWithParams(`
            SELECT dg.*, kh.HoTen
            FROM DanhGia dg
            JOIN KhachHang kh ON dg.MaKhachHang = kh.MaKhachHang
            WHERE dg.MaPhong = @MaPhong
            ORDER BY dg.NgayDanhGia DESC
        `, { MaPhong: parseInt(req.params.id) });

        res.json({ success: true, data: { room: rooms[0], reviews } });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM PHONG ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu } = req.body;

        if (!SoPhong || !MaLoaiPhong) {
            return res.status(400).json({ success: false, message: 'Vui long nhap SoPhong va MaLoaiPhong.' });
        }

        // Kiem tra so phong da ton tai
        const existing = await db.queryWithParams("SELECT * FROM Phong WHERE SoPhong = @SoPhong", { SoPhong });
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'So phong da ton tai.' });
        }

        await db.execute(`
            INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu)
            VALUES (@SoPhong, @MaLoaiPhong, @Tang, @TrangThai, @GhiChu)
        `, { SoPhong, MaLoaiPhong, Tang: Tang || null, TrangThai: TrangThai || 'Trống', GhiChu: GhiChu || '' });

        res.status(201).json({ success: true, message: 'Them phong thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT PHONG ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu } = req.body;

        await db.execute(`
            UPDATE Phong SET
                SoPhong = @SoPhong, MaLoaiPhong = @MaLoaiPhong,
                Tang = @Tang, TrangThai = @TrangThai, GhiChu = @GhiChu
            WHERE MaPhong = @MaPhong
        `, { MaPhong: parseInt(req.params.id), SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu });

        res.json({ success: true, message: 'Cap nhat phong thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA PHONG ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM Phong WHERE MaPhong = @MaPhong', { MaPhong: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa phong thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
