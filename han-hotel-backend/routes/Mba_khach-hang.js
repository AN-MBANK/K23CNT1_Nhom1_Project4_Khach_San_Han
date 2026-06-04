/**
 * ROUTE: QUAN LY KHACH HANG
 * File: routes/khach-hang.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH KHACH HANG ====================
router.get('/', async (req, res) => {
    try {
        const { keyword } = req.query;
        let sql = `
            SELECT kh.*,
                (SELECT COUNT(*) FROM DatPhong WHERE MaKhachHang = kh.MaKhachHang) AS SoLanDat
            FROM KhachHang kh
            WHERE 1=1
        `;
        const params = {};
        if (keyword) {
            sql += ' AND (kh.HoTen LIKE @keyword OR kh.Email LIKE @keyword OR kh.SoDienThoai LIKE @keyword)';
            params.keyword = '%' + keyword + '%';
        }
        sql += ' ORDER BY kh.MaKhachHang DESC';

        const data = await db.queryWithParams(sql, params);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET KHACH HANG ====================
router.get('/:id', async (req, res) => {
    try {
        const data = await db.queryWithParams('SELECT * FROM KhachHang WHERE MaKhachHang = @MaKhachHang', { MaKhachHang: parseInt(req.params.id) });
        if (data.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });

        // Lay lich su dat phong
        const history = await db.queryWithParams(`
            SELECT dp.*, p.SoPhong, lp.TenLoaiPhong
            FROM DatPhong dp
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            WHERE dp.MaKhachHang = @MaKhachHang
            ORDER BY dp.NgayDat DESC
        `, { MaKhachHang: parseInt(req.params.id) });

        res.json({ success: true, data: { customer: data[0], history } });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== THEM KHACH HANG ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi } = req.body;
        if (!HoTen || !SoDienThoai || !Email) {
            return res.status(400).json({ success: false, message: 'Vui long nhap day du thong tin.' });
        }
        await db.execute(`
            INSERT INTO KhachHang (HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi)
            VALUES (@HoTen, @CMND_CCCD, @SoDienThoai, @Email, @QuocTich, @DiaChi)
        `, { HoTen, CMND_CCCD: CMND_CCCD || null, SoDienThoai, Email, QuocTich: QuocTich || 'Việt Nam', DiaChi: DiaChi || '' });
        res.status(201).json({ success: true, message: 'Them khach hang thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT ====================
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi } = req.body;
        await db.execute(`
            UPDATE KhachHang SET HoTen=@HoTen, CMND_CCCD=@CMND_CCCD,
                SoDienThoai=@SoDienThoai, Email=@Email, QuocTich=@QuocTich, DiaChi=@DiaChi
            WHERE MaKhachHang=@MaKhachHang
        `, { MaKhachHang: parseInt(req.params.id), HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi });
        res.json({ success: true, message: 'Cap nhat thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== XOA ====================
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.execute('DELETE FROM KhachHang WHERE MaKhachHang=@MaKhachHang', { MaKhachHang: parseInt(req.params.id) });
        res.json({ success: true, message: 'Xoa thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
