/**
 * ROUTE: QUAN LY HOA DON
 * File: routes/hoa-don.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH HOA DON ====================
router.get('/', async (req, res) => {
    try {
        const data = await db.query(`
            SELECT hd.*,
                kh.HoTen AS TenKhachHang,
                nv.HoTen AS TenNhanVien,
                p.SoPhong
            FROM HoaDon hd
            JOIN DatPhong dp ON hd.MaDatPhong = dp.MaDatPhong
            JOIN KhachHang kh ON dp.MaKhachHang = kh.MaKhachHang
            JOIN NhanVien nv ON hd.MaNhanVien = nv.MaNhanVien
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            ORDER BY hd.NgayLap DESC
        `);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET HOA DON ====================
router.get('/:id', async (req, res) => {
    try {
        const invoices = await db.queryWithParams(`
            SELECT hd.*,
                dp.MaKhachHang, dp.MaPhong, dp.NgayNhanPhong, dp.NgayTraPhong,
                kh.HoTen AS TenKhachHang, kh.Email, kh.SoDienThoai,
                nv.HoTen AS TenNhanVien,
                p.SoPhong, lp.TenLoaiPhong, lp.DonGia
            FROM HoaDon hd
            JOIN DatPhong dp ON hd.MaDatPhong = dp.MaDatPhong
            JOIN KhachHang kh ON dp.MaKhachHang = kh.MaKhachHang
            JOIN NhanVien nv ON hd.MaNhanVien = nv.MaNhanVien
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            WHERE hd.MaHoaDon = @MaHoaDon
        `, { MaHoaDon: parseInt(req.params.id) });

        if (invoices.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });

        // Lay dich vu
        const services = await db.queryWithParams(`
            SELECT sdv.*, dv.TenDichVu, dv.DonViTinh
            FROM SuDungDichVu sdv
            JOIN DichVu dv ON sdv.MaDichVu = dv.MaDichVu
            WHERE sdv.MaDatPhong = @MaDatPhong
        `, { MaDatPhong: invoices[0].MaDatPhong });

        res.json({ success: true, data: { invoice: invoices[0], services } });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAP HOA DON ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { MaDatPhong, MaNhanVien, TongTienPhong, TongTienDichVu, TongTienGiam, ThanhTien, HinhThucThanhToan } = req.body;

        if (!MaDatPhong || !MaNhanVien) {
            return res.status(400).json({ success: false, message: 'Vui long nhap day du thong tin.' });
        }

        const result = await db.execute(`
            INSERT INTO HoaDon (MaDatPhong, MaNhanVien, TongTienPhong, TongTienDichVu, TongTienGiam, ThanhTien, HinhThucThanhToan)
            VALUES (@MaDatPhong, @MaNhanVien, @TongTienPhong, @TongTienDichVu, @TongTienGiam, @ThanhTien, @HinhThucThanhToan);
            SELECT SCOPE_IDENTITY() AS MaHoaDon;
        `, { MaDatPhong, MaNhanVien, TongTienPhong: TongTienPhong || 0, TongTienDichVu: TongTienDichVu || 0, TongTienGiam: TongTienGiam || 0, ThanhTien: ThanhTien || 0, HinhThucThanhToan: HinhThucThanhToan || 'Tiền mặt' });

        // Cap nhat trang thai dat phong
        await db.execute(
            "UPDATE DatPhong SET TrangThai = N'Đã trả phòng' WHERE MaDatPhong = @MaDatPhong",
            { MaDatPhong }
        );

        res.status(201).json({
            success: true,
            message: 'Lap hoa don thanh cong!',
            data: { MaHoaDon: result.recordset[0].MaHoaDon }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
