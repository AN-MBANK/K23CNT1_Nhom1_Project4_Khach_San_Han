/**
 * ROUTE: QUAN LY KHUYEN MAI
 * File: routes/khuyen-mai.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH KHUYEN MAI ====================
router.get('/', async (req, res) => {
    try {
        const data = await db.query(`
            SELECT km.*,
                (SELECT COUNT(*) FROM DatPhong WHERE MaKhuyenMai = km.MaKhuyenMai) AS SoLuongSuDung
            FROM KhuyenMai km
            ORDER BY km.MaKhuyenMai DESC
        `);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== KIEM TRA MA KHUYEN MAI ====================
router.get('/kiem-tra/:code', async (req, res) => {
    try {
        const data = await db.queryWithParams(`
            SELECT * FROM KhuyenMai
            WHERE MaCode = @MaCode
            AND TrangThai = N'Đang áp dụng'
            AND NgayBatDau <= GETDATE() AND NgayKetThuc >= GETDATE()
        `, { MaCode: req.params.code });

        if (data.length === 0) {
            return res.json({ success: false, message: 'Ma khuyen mai khong hop le hoac da het han.' });
        }

        res.json({ success: true, data: data[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM KHUYEN MAI ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai } = req.body;
        if (!TenChuongTrinh || !MaCode) {
            return res.status(400).json({ success: false, message: 'Vui long nhap day du thong tin.' });
        }
        await db.execute(`
            INSERT INTO KhuyenMai (TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai)
            VALUES (@TenChuongTrinh, @MaCode, @PhanTramGiam, @NgayBatDau, @NgayKetThuc, @TrangThai)
        `, { TenChuongTrinh, MaCode, PhanTramGiam: PhanTramGiam || 0, NgayBatDau, NgayKetThuc, TrangThai: TrangThai || 'Đang áp dụng' });
        res.status(201).json({ success: true, message: 'Them khuyen mai thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai } = req.body;
        await db.execute(`
            UPDATE KhuyenMai SET TenChuongTrinh=@TenChuongTrinh, MaCode=@MaCode,
                PhanTramGiam=@PhanTramGiam, NgayBatDau=@NgayBatDau, NgayKetThuc=@NgayKetThuc, TrangThai=@TrangThai
            WHERE MaKhuyenMai=@MaKhuyenMai
        `, { MaKhuyenMai: parseInt(req.params.id), TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai });
        res.json({ success: true, message: 'Cap nhat thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM KhuyenMai WHERE MaKhuyenMai=@MaKhuyenMai', { MaKhuyenMai: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
