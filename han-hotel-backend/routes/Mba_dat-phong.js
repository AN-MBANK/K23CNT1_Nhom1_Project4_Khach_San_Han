/**
 * ROUTE: QUAN LY DAT PHONG
 * File: routes/dat-phong.js
 */
const express = require('express');
const router = express.Router();
const db = require('../config/Mba_db');
const { authMiddleware } = require('../middleware/Mba_auth');

// ==================== LAY DANH SACH DAT PHONG ====================
router.get('/', async (req, res) => {
    try {
        const { TrangThai, MaKhachHang } = req.query;

        let sql = `
            SELECT dp.*,
                kh.HoTen AS TenKhachHang, kh.SoDienThoai,
                p.SoPhong, lp.TenLoaiPhong, lp.DonGia,
                km.MaCode, km.PhanTramGiam, km.TenChuongTrinh
            FROM DatPhong dp
            JOIN KhachHang kh ON dp.MaKhachHang = kh.MaKhachHang
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            LEFT JOIN KhuyenMai km ON dp.MaKhuyenMai = km.MaKhuyenMai
            WHERE 1=1
        `;
        const params = {};

        if (TrangThai) {
            sql += ' AND dp.TrangThai = @TrangThai';
            params.TrangThai = TrangThai;
        }
        if (MaKhachHang) {
            sql += ' AND dp.MaKhachHang = @MaKhachHang';
            params.MaKhachHang = parseInt(MaKhachHang);
        }

        sql += ' ORDER BY dp.NgayDat DESC';
        const data = await db.queryWithParams(sql, params);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== LAY CHI TIET DAT PHONG ====================
router.get('/:id', async (req, res) => {
    try {
        const data = await db.queryWithParams(`
            SELECT dp.*,
                kh.HoTen AS TenKhachHang, kh.Email, kh.SoDienThoai, kh.CMND_CCCD,
                p.SoPhong, p.Tang, lp.TenLoaiPhong, lp.DonGia,
                km.MaCode, km.PhanTramGiam
            FROM DatPhong dp
            JOIN KhachHang kh ON dp.MaKhachHang = kh.MaKhachHang
            JOIN Phong p ON dp.MaPhong = p.MaPhong
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            LEFT JOIN KhuyenMai km ON dp.MaKhuyenMai = km.MaKhuyenMai
            WHERE dp.MaDatPhong = @MaDatPhong
        `, { MaDatPhong: parseInt(req.params.id) });

        if (data.length === 0) return res.status(404).json({ success: false, message: 'Khong tim thay.' });

        // Lay dich vu su dung
        const services = await db.queryWithParams(`
            SELECT sdv.*, dv.TenDichVu, dv.DonGia, dv.DonViTinh
            FROM SuDungDichVu sdv
            JOIN DichVu dv ON sdv.MaDichVu = dv.MaDichVu
            WHERE sdv.MaDatPhong = @MaDatPhong
        `, { MaDatPhong: parseInt(req.params.id) });

        res.json({ success: true, data: { booking: data[0], services } });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== DAT PHONG MOI ====================
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { MaKhachHang, MaPhong, NgayNhanPhong, NgayTraPhong, MaKhuyenMai, TienCoc } = req.body;

        if (!MaKhachHang || !MaPhong || !NgayNhanPhong || !NgayTraPhong) {
            return res.status(400).json({ success: false, message: 'Vui long nhap day du thong tin.' });
        }

        // Kiem tra phong con trong
        const roomCheck = await db.queryWithParams(`
            SELECT TrangThai FROM Phong WHERE MaPhong = @MaPhong
        `, { MaPhong: parseInt(MaPhong) });

        if (roomCheck.length === 0) {
            return res.status(404).json({ success: false, message: 'Phong khong ton tai.' });
        }

        // Kiem tra ngay tra > ngay nhan
        if (new Date(NgayTraPhong) <= new Date(NgayNhanPhong)) {
            return res.status(400).json({ success: false, message: 'Ngay tra phong phai sau ngay nhan phong.' });
        }

        // Kiem tra trung lich dat phong (date-range overlap)
        const conflictCheck = await db.queryWithParams(`
            SELECT dp.MaDatPhong FROM DatPhong dp
            WHERE dp.MaPhong = @MaPhong
              AND dp.TrangThai NOT IN (N'Đã hủy', N'Đã trả phòng')
              AND @NgayNhanPhong < dp.NgayTraPhong
              AND @NgayTraPhong > dp.NgayNhanPhong
        `, { MaPhong: parseInt(MaPhong), NgayNhanPhong, NgayTraPhong });

        if (conflictCheck.length > 0) {
            return res.status(400).json({ success: false, message: 'Phong da duoc dat trong khoang thoi gian nay. Vui long chon ngay khac hoac phong khac.' });
        }

        // Kiem tra khuyen mai hop le
        let kmParam = { MaKhuyenMai: null };
        let phanTramGiam = 0;
        if (MaKhuyenMai) {
            const kmCheck = await db.queryWithParams(`
                SELECT * FROM KhuyenMai
                WHERE MaKhuyenMai = @MaKhuyenMai
                AND TrangThai = N'Đang áp dụng'
                AND NgayBatDau <= GETDATE() AND NgayKetThuc >= GETDATE()
            `, { MaKhuyenMai });
            if (kmCheck.length === 0) {
                return res.status(400).json({ success: false, message: 'Ma khuyen mai khong hop le hoac da het han.' });
            }
            phanTramGiam = kmCheck[0].PhanTramGiam || 0;
            kmParam = { MaKhuyenMai };
        }

        // Tinh so dem va tien phong
        const roomInfo = await db.queryWithParams(`
            SELECT p.SoPhong, lp.TenLoaiPhong, lp.DonGia, lp.DonGiaTheoGio
            FROM Phong p
            JOIN LoaiPhong lp ON p.MaLoaiPhong = lp.MaLoaiPhong
            WHERE p.MaPhong = @MaPhong
        `, { MaPhong: parseInt(MaPhong) });

        const donGia = roomInfo[0].DonGia || 0;
        const ngayNhan = new Date(NgayNhanPhong);
        const ngayTra = new Date(NgayTraPhong);
        // Tinh so dem: lam tron len (Math.ceil cho ca checkin/trong ngay)
        const soDem = Math.ceil((ngayTra - ngayNhan) / (1000 * 60 * 60 * 24));
        const tongTienPhong = donGia * soDem;
        const tongTienGiam = Math.round(tongTienPhong * phanTramGiam / 100);
        const thanhTien = tongTienPhong - tongTienGiam;

        // Tao dat phong
        const result = await db.execute(`
            INSERT INTO DatPhong (MaKhachHang, MaPhong, MaKhuyenMai, NgayNhanPhong, NgayTraPhong, TienCoc, TrangThai)
            VALUES (@MaKhachHang, @MaPhong, @MaKhuyenMai, @NgayNhanPhong, @NgayTraPhong, @TienCoc, N'Chờ xác nhận');
            SELECT SCOPE_IDENTITY() AS MaDatPhong;
        `, { MaKhachHang, MaPhong, MaKhuyenMai, NgayNhanPhong, NgayTraPhong, TienCoc: TienCoc || 0 });

        // Cap nhat trang thai phong
        await db.execute(
            "UPDATE Phong SET TrangThai = N'Đã đặt' WHERE MaPhong = @MaPhong",
            { MaPhong }
        );

        res.status(201).json({
            success: true,
            message: 'Dat phong thanh cong! Vui long cho xac nhan.',
            data: {
                MaDatPhong: result.recordset[0].MaDatPhong,
                SoDem: soDem,
                DonGia: donGia,
                TongTienPhong: tongTienPhong,
                PhanTramGiam: phanTramGiam,
                TongTienGiam: tongTienGiam,
                ThanhTien: thanhTien
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

// ==================== CAP NHAT TRANG THAI DAT PHONG ====================
router.put('/:id/trang-thai', authMiddleware, async (req, res) => {
    try {
        const { TrangThai } = req.body;
        const MaDatPhong = parseInt(req.params.id);

        if (!TrangThai) {
            return res.status(400).json({ success: false, message: 'Vui long nhap trang thai moi.' });
        }

        // Lay thong tin dat phong
        const booking = await db.queryWithParams(
            'SELECT MaPhong FROM DatPhong WHERE MaDatPhong = @MaDatPhong',
            { MaDatPhong }
        );

        if (booking.length === 0) {
            return res.status(404).json({ success: false, message: 'Khong tim thay dat phong.' });
        }

        // Cap nhat trang thai
        await db.execute(
            'UPDATE DatPhong SET TrangThai = @TrangThai WHERE MaDatPhong = @MaDatPhong',
            { MaDatPhong, TrangThai }
        );

        // Cap nhat trang thai phong tuong ung
        if (TrangThai === 'Đã xác nhận' || TrangThai === 'Đang lưu trú') {
            await db.execute("UPDATE Phong SET TrangThai = N'Đang sử dụng' WHERE MaPhong = @MaPhong", { MaPhong: booking[0].MaPhong });
        } else if (TrangThai === 'Đã trả phòng' || TrangThai === 'Đã hủy') {
            await db.execute("UPDATE Phong SET TrangThai = N'Trống' WHERE MaPhong = @MaPhong", { MaPhong: booking[0].MaPhong });
        }

        res.json({ success: true, message: 'Cap nhat trang thai thanh cong!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Loi server: ' + err.message });
    }
});

module.exports = router;
