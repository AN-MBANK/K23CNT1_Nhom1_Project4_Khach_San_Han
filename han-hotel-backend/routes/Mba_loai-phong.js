/**
 * ROUTE: QUAN LY LOAI PHONG
 * File: routes/loai-phong.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH LOAI PHONG ====================
router.get('/', async (req, res) => {
    try {
        const data = await db.query(`
            SELECT lp.*,
                (SELECT COUNT(*) FROM Phong WHERE MaLoaiPhong = lp.MaLoaiPhong) AS SoLuongPhong,
                (SELECT COUNT(*) FROM Phong WHERE MaLoaiPhong = lp.MaLoaiPhong AND TrangThai = N'Trống') AS SoPhongTrong
            FROM LoaiPhong lp
            ORDER BY lp.DonGia
        `);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET ====================
router.get('/:id', async (req, res) => {
    try {
        const data = await db.queryWithParams('SELECT * FROM LoaiPhong WHERE MaLoaiPhong = @MaLoaiPhong', { MaLoaiPhong: parseInt(req.params.id) });
        if (data.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });
        res.json({ success: true, data: data[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM LOAI PHONG ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa } = req.body;
        if (!TenLoaiPhong || !DonGia) {
            return res.status(400).json({ success: false, message: 'Vui long nhap ten va don gia.' });
        }
        await db.execute(`
            INSERT INTO LoaiPhong (TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa)
            VALUES (@TenLoaiPhong, @DonGia, @SoNguoiToiDa, @MoTa)
        `, { TenLoaiPhong, DonGia, SoNguoiToiDa: SoNguoiToiDa || 2, MoTa: MoTa || '' });
        res.status(201).json({ success: true, message: 'Them loai phong thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa } = req.body;
        await db.execute(`
            UPDATE LoaiPhong SET TenLoaiPhong=@TenLoaiPhong, DonGia=@DonGia,
                SoNguoiToiDa=@SoNguoiToiDa, MoTa=@MoTa
            WHERE MaLoaiPhong=@MaLoaiPhong
        `, { MaLoaiPhong: parseInt(req.params.id), TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa });
        res.json({ success: true, message: 'Cap nhat thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM LoaiPhong WHERE MaLoaiPhong=@MaLoaiPhong', { MaLoaiPhong: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
