-- ============================================
--  HAN HOTEL - DU LIEU KHOI TAO (SEED DATA)
--  Chay script nay trong SSMS de tao du lieu ban dau
--  ============================================

USE [QL_KhachSan_HAN]
GO

-- ==================== 1. VAi TRO ====================
-- Kiem tra xem da co du lieu chua, neu chua thi chen
IF NOT EXISTS (SELECT 1 FROM VaiTro)
BEGIN
    INSERT INTO VaiTro (TenVaiTro, MoTa) VALUES (N'Quản trị', N'Quan tri he thong - co toan quyen');
    INSERT INTO VaiTro (TenVaiTro, MoTa) VALUES (N'Khách hàng', N'Khach hang dat phong va su dung dich vu');
    PRINT N'✅ Da them 2 vai tro: Quan tri, Khach hang';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang VaiTro da co du lieu, bo qua.';
END
GO

-- ==================== 2. LOAI PHONG ====================
IF NOT EXISTS (SELECT 1 FROM LoaiPhong)
BEGIN
    INSERT INTO LoaiPhong (TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa) 
    VALUES (N'Standard', 800000, 2, N'Phong tien nghi co day du thiet bi co ban, phu hop cho ky nghi thoai mai.');

    INSERT INTO LoaiPhong (TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa) 
    VALUES (N'Superior', 1200000, 2, N'Khong gian rong rai hon voi ban cong city view va tien nghi nang cao.');

    INSERT INTO LoaiPhong (TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa) 
    VALUES (N'Deluxe', 1800000, 3, N'Trai nghiem xa hoa voi phong Deluxe view bien, bon tam va dich vu VIP.');

    INSERT INTO LoaiPhong (TenLoaiPhong, DonGia, SoNguoiToiDa, MoTa) 
    VALUES (N'Suite', 3500000, 4, N'Suite hoang gia voi phong khach rieng, bep mini va dich vu quan gia rieng.');

    PRINT N'✅ Da them 4 loai phong: Standard, Superior, Deluxe, Suite';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang LoaiPhong da co du lieu, bo qua.';
END
GO

-- ==================== 3. PHONG ====================
IF NOT EXISTS (SELECT 1 FROM Phong)
BEGIN
    -- Tang 1 - Standard (5 phong)
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('101', 1, 1, N'Trống', N'Tang 1 - huong vuon');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('102', 1, 1, N'Trống', N'Tang 1 - huong vuon');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('103', 1, 1, N'Trống', N'Tang 1 - huong vuon');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('104', 1, 1, N'Trống', N'Tang 1 - huong vuon');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('105', 1, 1, N'Trống', N'Tang 1 - huong vuon');

    -- Tang 2 - Standard (5 phong) + Superior (5 phong)
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('201', 1, 2, N'Trống', N'Tang 2 - huong thanh pho');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('202', 1, 2, N'Trống', N'Tang 2 - huong thanh pho');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('203', 1, 2, N'Trống', N'Tang 2 - huong thanh pho');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('204', 2, 2, N'Trống', N'Tang 2 - Superior huong thanh pho');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('205', 2, 2, N'Trống', N'Tang 2 - Superior huong thanh pho');

    -- Tang 3 - Superior (5 phong) + Deluxe (5 phong)
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('301', 2, 3, N'Trống', N'Tang 3 - Superior huong bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('302', 2, 3, N'Trống', N'Tang 3 - Superior huong bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('303', 3, 3, N'Trống', N'Tang 3 - Deluxe view bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('304', 3, 3, N'Trống', N'Tang 3 - Deluxe view bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('305', 3, 3, N'Trống', N'Tang 3 - Deluxe view bien');

    -- Tang 4 - Deluxe (5 phong)
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('401', 3, 4, N'Trống', N'Tang 4 - Deluxe huong bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('402', 3, 4, N'Trống', N'Tang 4 - Deluxe huong bien');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('403', 3, 4, N'Trống', N'Tang 4 - Deluxe huong bien');

    -- Tang 5 - Suite (4 phong)
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('501', 4, 5, N'Trống', N'Tang 5 - Suite hoang gia');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('502', 4, 5, N'Trống', N'Tang 5 - Suite hoang gia');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('503', 4, 5, N'Trống', N'Tang 5 - Suite hoang gia');
    INSERT INTO Phong (SoPhong, MaLoaiPhong, Tang, TrangThai, GhiChu) VALUES ('504', 4, 5, N'Trống', N'Tang 5 - Suite Presidential');

    PRINT N'✅ Da them 25 phong (tang 1-5)';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang Phong da co du lieu, bo qua.';
END
GO

-- ==================== 4. DICH VU ====================
IF NOT EXISTS (SELECT 1 FROM DichVu)
BEGIN
    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Nhà hàng Á-Âu', 250000, N'người', N'Buffet sang da dang, am thuc A-Au dang cap voi dau bep noi tieng.');

    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Spa & Massage', 500000, N'lần', N'Tri lieu thu gian toan than voi ky thuat massage truyen thong va hien dai.');

    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Hồ bơi', 100000, N'lượt', N'Ho boi ngoai troi panorama tam nhin thanh pho voi khu vuc pool bar.');

    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Gym & Fitness', 80000, N'lượt', N'Phong tap hien dai voi may moc chuyen nghiep va huan luyen vien ca nhan.');

    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Giặt ủi', 50000, N'lượt', N'Dich vu giat ui nhanh chong, phuc vu trong ngay.');

    INSERT INTO DichVu (TenDichVu, DonGia, DonViTinh, MoTa) 
    VALUES (N'Đưa đón sân bay', 500000, N'lượt', N'Dich vu dua don san bay TSN noi dia.');

    PRINT N'✅ Da them 6 dich vu';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang DichVu da co du lieu, bo qua.';
END
GO

-- ==================== 5. KHUYEN MAI ====================
IF NOT EXISTS (SELECT 1 FROM KhuyenMai)
BEGIN
    INSERT INTO KhuyenMai (TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai) 
    VALUES (N'Khuyến mãi mùa hè', 'SUMMER2026', 15, '2026-05-01', '2026-08-31', N'Đang áp dụng');

    INSERT INTO KhuyenMai (TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai) 
    VALUES (N'Giảm giá cuối tuần', 'WEEKEND', 10, '2026-01-01', '2026-12-31', N'Đang áp dụng');

    INSERT INTO KhuyenMai (TenChuongTrinh, MaCode, PhanTramGiam, NgayBatDau, NgayKetThuc, TrangThai) 
    VALUES (N'Khách hàng mới', 'NEWVIP', 20, '2026-01-01', '2026-12-31', N'Đang áp dụng');

    PRINT N'✅ Da them 3 chuong trinh khuyen mai (SUMMER2026, WEEKEND, NEWVIP)';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang KhuyenMai da co du lieu, bo qua.';
END
GO

-- ==================== 6. TAI KHOAN ADMIN MAC DINH ====================
-- Cap nhat mat khau admin (dam bao hash dung cho admin123)
UPDATE TaiKhoan SET MatKhau = '$2a$10$OBOconr2K6r6wsZZnYljl.JgEOqBJK4mvMelCo9XkbpqNOU2GngH.' WHERE TenDangNhap = 'admin';

IF NOT EXISTS (SELECT 1 FROM TaiKhoan WHERE TenDangNhap = 'admin')
BEGIN
    -- Mat khau: admin123 (da hash bang bcrypt)
    INSERT INTO TaiKhoan (TenDangNhap, MatKhau, MaVaiTro, TrangThai) 
    VALUES ('admin', '$2a$10$OBOconr2K6r6wsZZnYljl.JgEOqBJK4mvMelCo9XkbpqNOU2GngH.', 1, N'Hoạt động');

    PRINT N'✅ Da tao tai khoan admin mac dinh';
    PRINT N'   Ten dang nhap: admin';
    PRINT N'   Mat khau: admin123';
END
ELSE
BEGIN
    PRINT N'✅ Da cap nhat mat khau admin';
END
GO

-- ==================== 7. NHAN VIEN MAC DINH ====================
IF NOT EXISTS (SELECT 1 FROM NhanVien)
BEGIN
    -- Lay MaTaiKhoan cua admin vua tao
    DECLARE @MaTKAdmin INT;
    SELECT @MaTKAdmin = MaTaiKhoan FROM TaiKhoan WHERE TenDangNhap = 'admin';

    INSERT INTO NhanVien (HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong, MaTaiKhoan) 
    VALUES (N'Nguyễn Văn Admin', '1990-01-15', N'Nam', '0901234567', 'admin@hanhotel.vn', N'123 Nguyễn Huệ, Q.1, TP.HCM', N'Quản lý', 20000000, @MaTKAdmin);

    INSERT INTO NhanVien (HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong) 
    VALUES (N'Trần Thị Hoa', '1992-05-20', N'Nữ', '0901234568', 'hoa.reception@hanhotel.vn', N'456 Lê Lợi, Q.1, TP.HCM', N'Lễ tân', 10000000, NULL);

    INSERT INTO NhanVien (HoTen, NgaySinh, GioiTinh, SoDienThoai, Email, DiaChi, ChucVu, Luong) 
    VALUES (N'Lê Minh Tuấn', '1995-08-10', N'Nam', '0901234569', 'tuan.housekeeping@hanhotel.vn', N'789 Điện Biên Phủ, Q.1, TP.HCM', N'Buồng phòng', 9000000, NULL);

    PRINT N'✅ Da them 3 nhan vien';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang NhanVien da co du lieu, bo qua.';
END
GO

-- ==================== 8. KHACH HANG MAC DINH ====================
IF NOT EXISTS (SELECT 1 FROM KhachHang)
BEGIN
    INSERT INTO KhachHang (HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi) 
    VALUES (N'Nguyễn Anh Tuấn', '0791990012345', '0912345678', 'tuanna@email.com', N'Việt Nam', N'123 Nguyễn Huệ, Q.1, TP.HCM');

    INSERT INTO KhachHang (HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi) 
    VALUES (N'Trần Lan Phương', '0891995067890', '0912345679', 'phuongtl@email.com', N'Việt Nam', N'456 Lê Lợi, Q.2, TP.HCM');

    INSERT INTO KhachHang (HoTen, CMND_CCCD, SoDienThoai, Email, QuocTich, DiaChi) 
    VALUES (N'Lê Minh Hoàng', '0791993012345', '0912345680', 'hoanglm@email.com', N'Việt Nam', N'789 Điện Biên Phủ, Q.3, TP.HCM');

    PRINT N'✅ Da them 3 khach hang mau';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang KhachHang da co du lieu, bo qua.';
END
GO

-- ==================== 9. DAT PHONG MAU ====================
IF NOT EXISTS (SELECT 1 FROM DatPhong)
BEGIN
    -- Lay MaPhong va MaKhachHang
    DECLARE @MaPhong1 INT, @MaPhong4 INT, @MaKH1 INT, @MaKH2 INT, @MaKM1 INT;

    SELECT @MaPhong1 = MaPhong FROM Phong WHERE SoPhong = '501';
    SELECT @MaPhong4 = MaPhong FROM Phong WHERE SoPhong = '303';
    SELECT @MaKH1 = MaKhachHang FROM KhachHang WHERE Email = 'tuanna@email.com';
    SELECT @MaKH2 = MaKhachHang FROM KhachHang WHERE Email = 'phuongtl@email.com';
    SELECT @MaKM1 = MaKhuyenMai FROM KhuyenMai WHERE MaCode = 'WEEKEND';

    -- Dat phong 1: Da thanh toan
    INSERT INTO DatPhong (MaKhachHang, MaPhong, MaKhuyenMai, NgayNhanPhong, NgayTraPhong, TienCoc, TrangThai) 
    VALUES (@MaKH1, @MaPhong1, @MaKM1, '2026-03-01', '2026-03-05', 3500000, N'Đã trả phòng');

    -- Dat phong 2: Dang luu tru
    INSERT INTO DatPhong (MaKhachHang, MaPhong, NgayNhanPhong, NgayTraPhong, TienCoc, TrangThai) 
    VALUES (@MaKH2, @MaPhong4, '2026-05-15', '2026-05-18', 1800000, N'Đang lưu trú');

    -- Cap nhat trang thai phong tuong ung
    UPDATE Phong SET TrangThai = N'Đang sử dụng' WHERE SoPhong = '303';

    PRINT N'✅ Da them 2 dat phong mau';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang DatPhong da co du lieu, bo qua.';
END
GO

-- ==================== 10. HOA DON MAU ====================
IF NOT EXISTS (SELECT 1 FROM HoaDon)
BEGIN
    DECLARE @MaDP1 INT, @MaNV1 INT;
    
    SELECT @MaDP1 = MaDatPhong FROM DatPhong WHERE TrangThai = N'Đã trả phòng';
    SELECT @MaNV1 = MaNhanVien FROM NhanVien WHERE ChucVu = N'Quản lý';

    INSERT INTO HoaDon (MaDatPhong, MaNhanVien, TongTienPhong, TongTienDichVu, TongTienGiam, ThanhTien, HinhThucThanhToan) 
    VALUES (@MaDP1, @MaNV1, 14000000, 750000, 2100000, 12650000, N'Thanh toán online');

    PRINT N'✅ Da them 1 hoa don mau';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang HoaDon da co du lieu, bo qua.';
END
GO

-- ==================== 11. DANH GIA MAU ====================
IF NOT EXISTS (SELECT 1 FROM DanhGia)
BEGIN
    DECLARE @MaKH_DG INT, @MaPhong_DG INT;

    SELECT @MaKH_DG = MaKhachHang FROM KhachHang WHERE Email = 'tuanna@email.com';
    SELECT @MaPhong_DG = MaPhong FROM Phong WHERE SoPhong = '501';

    INSERT INTO DanhGia (MaKhachHang, MaPhong, DiemSo, NoiDung, NgayDanhGia) 
    VALUES (@MaKH_DG, @MaPhong_DG, 5, N'Phong rất sạch sẽ và rộng rãi. Nhân viên nhiệt tình, buffet sáng tuyệt vời. Chắc chắn sẽ quay lại!', '2026-03-06');

    PRINT N'✅ Da them 1 danh gia mau';
END
ELSE
BEGIN
    PRINT N'ℹ️ Bang DanhGia da co du lieu, bo qua.';
END
GO

-- ==================== XONG ====================
PRINT N'';
PRINT N'========================================';
PRINT N'  ✅ KHOI TAO DU LIEU THANH CONG!';
PRINT N'========================================';
PRINT N'  Tai khoan Admin:';
PRINT N'    Username: admin';
PRINT N'    Password: admin123';
PRINT N'========================================';
PRINT N'  Ma khuyen mai test:';
PRINT N'    SUMMER2026 - giam 15%';
PRINT N'    WEEKEND    - giam 10%';
PRINT N'    NEWVIP     - giam 20%';
PRINT N'========================================';
GO
