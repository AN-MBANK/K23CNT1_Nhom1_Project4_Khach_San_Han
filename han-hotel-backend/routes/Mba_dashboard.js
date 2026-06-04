/**
 * ROUTE: THONG KE DASHBOARD
 * File: routes/dashboard.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== THONG KE TONG QUAN ====================
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        // Tong so phong
        const totalRooms = await db.query('SELECT COUNT(*) AS Total FROM Phong');
        // Tong khach hang
        const totalCustomers = await db.query('SELECT COUNT(*) AS Total FROM KhachHang');
        // Tong nhan vien
        const totalStaff = await db.query('SELECT COUNT(*) AS Total FROM NhanVien');

        // Dat phong hom nay
        const todayBookings = await db.query("SELECT COUNT(*) AS Total FROM DatPhong WHERE CAST(NgayDat AS DATE) = CAST(GETDATE() AS DATE)");

        // Doanh thu thang nay
        const revenue = await db.query(`
            SELECT ISNULL(SUM(ThanhTien), 0) AS Total
            FROM HoaDon
            WHERE MONTH(NgayLap) = MONTH(GETDATE()) AND YEAR(NgayLap) = YEAR(GETDATE())
        `);

        // Trang thai phong
        const roomStatus = await db.query(`
            SELECT TrangThai, COUNT(*) AS SoLuong
            FROM Phong
            GROUP BY TrangThai
        `);

        // Doanh thu 6 thang gan nhat
        const monthlyRevenue = await db.query(`
            SELECT
                FORMAT(NgayLap, 'MM/yyyy') AS Thang,
                ISNULL(SUM(ThanhTien), 0) AS DoanhThu
            FROM HoaDon
            WHERE NgayLap >= DATEADD(MONTH, -6, GETDATE())
            GROUP BY FORMAT(NgayLap, 'MM/yyyy'), YEAR(NgayLap), MONTH(NgayLap)
            ORDER BY YEAR(NgayLap), MONTH(NgayLap)
        `);

        // Dat phong gan day
        const recentBookings = await db.query(`
            SELECT TOP 5 dp.*, kh.HoTen AS TenKhachHang, p.SoPhong, lp.TenLoaiPhong
            FROM DatPhong dp
            JOIN KhachHang kh ON dp.MaKhachHang = kh.MaKhachHang
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            ORDER BY dp.NgayDat DESC
        `);

        // Khuyen mai dang hoat dong
        const activePromotions = await db.query(`
            SELECT * FROM KhuyenMai
            WHERE TrangThai = N'Đang áp dụng'
            AND NgayBatDau <= GETDATE() AND NgayKetThuc >= GETDATE()
        `);

        // Khach hang moi thang nay (dem theo MaKhachHang - khong co cot ngay tao)
        const newCustomers = await db.query(`
            SELECT COUNT(*) AS Total FROM DatPhong
            WHERE MONTH(NgayDat) = MONTH(GETDATE())
              AND YEAR(NgayDat) = YEAR(GETDATE())
        `);

        res.json({
            success: true,
            data: {
                totalRooms: totalRooms[0].Total,
                totalCustomers: totalCustomers[0].Total,
                totalStaff: totalStaff[0].Total,
                todayBookings: todayBookings[0].Total,
                revenue: revenue[0].Total,
                roomStatus,
                monthlyRevenue,
                recentBookings,
                activePromotions,
                newCustomers: newCustomers[0].Total
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
