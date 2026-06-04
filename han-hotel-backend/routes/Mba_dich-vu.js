/**
 * ROUTE: QUAN LY DICH VU
 * File: routes/dich-vu.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH DICH VU ====================
router.get('/', async (req, res) => {
    try {
        const data = await db.query('SELECT * FROM DichVu ORDER BY MaDichVu');
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET ====================
router.get('/:id', async (req, res) => {
    try {
        const data = await db.queryWithParams('SELECT * FROM DichVu WHERE MaDichVu = @MaDichVu', { MaDichVu: parseInt(req.params.id) });
        if (data.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });
        res.json({ success: true, data: data[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM DICH VU ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { TenDichVu, DonGia, DonViTinh, MoTa } = req.body;
        if (!TenDichVu || !DonGia) {
            return res.status(400).json({ success: false, message: 'Vui long nhap ten va don gia.' });
        }
        await db.execute(`
            INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa)
            VALUES (@TenDichVu, @DonGia, @DonViTinh, @MoTa)
        `, { TenDichVu, DonGia, DonViTinh: DonViTinh || 'lần', MoTa: MoTa || '' });
        res.status(201).json({ success: true, message: 'Them dich vu thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { TenDichVu, DonGia, DonViTinh, MoTa } = req.body;
        await db.execute(`
            UPDATE DichVu SET TenDichVu=@TenDichVu, DonGia=@DonGia,
                DonViTinh=@DonViTinh, MoTa=@MoTa WHERE MaDichVu=@MaDichVu
        `, { MaDichVu: parseInt(req.params.id), TenDichVu, DonGia, DonViTinh, MoTa });
        res.json({ success: true, message: 'Cap nhat thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM DichVu WHERE MaDichVu=@MaDichVu', { MaDichVu: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
