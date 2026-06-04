// Hoa Don (Invoices) - HAN Hotel Admin
// Load danh sach hoa don + Lap hoa don moi

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('table tbody');

  // ===== Modal elements =====
  var modal = document.getElementById('invoice-modal');
  var openBtn = document.getElementById('open-add-invoice');
  var saveBtn = document.getElementById('btn-save-invoice');
  var form = document.getElementById('invoice-form');

  // ===== Format currency =====
  function formatMoney(n) {
    return Number(n || 0).toLocaleString('vi-VN');
  }

  // ===== Load Invoices =====
  function loadInvoices() {
    fetch('/api/hoa-don', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        if (res.data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="10">Khong co hoa don nao.</td></tr>';
          return;
        }
        tbody.innerHTML = res.data.map(function (hd, i) {
          var ngayLap = hd.NgayLap ? new Date(hd.NgayLap).toLocaleDateString('vi-VN') : '';
          var hinhThuc = hd.HinhThucThanhToan || 'Tiền mặt';
          return '<tr>' +
            '<td>' + (i + 1) + '</td>' +
            '<td><strong>HD' + String(hd.MaHoaDon).padStart(3, '0') + '</strong></td>' +
            '<td>DP' + String(hd.MaDatPhong).padStart(3, '0') + '</td>' +
            '<td>' + (hd.TenKhachHang || '') + '</td>' +
            '<td>' + ngayLap + '</td>' +
            '<td>' + formatMoney(hd.TongTienPhong) + 'đ</td>' +
            '<td>' + formatMoney(hd.TongTienDichVu) + 'đ</td>' +
            '<td><span style="color:#f59e0b;">-' + formatMoney(hd.TongTienGiam) + 'đ</span></td>' +
            '<td><strong>' + formatMoney(hd.ThanhTien) + 'đ</strong></td>' +
            '<td><span class="badge badge-green">' + hinhThuc + '</span></td>' +
          '</tr>';
        }).join('');
      })
      .catch(function () {
        if (tbody) tbody.innerHTML = '<tr><td colspan="10">Loi tai du lieu.</td></tr>';
      });
  }

  loadInvoices();

  // ===== Auto-calculate ThanhTien =====
  var fields = ['tong-tien-phong', 'tong-tien-dv', 'tong-tien-giam'];
  fields.forEach(function (fid) {
    var el = document.getElementById(fid);
    if (el) {
      el.addEventListener('input', function () {
        var phong = Number(document.getElementById('tong-tien-phong').value) || 0;
        var dv = Number(document.getElementById('tong-tien-dv').value) || 0;
        var giam = Number(document.getElementById('tong-tien-giam').value) || 0;
        var thanhTien = Math.max(0, phong + dv - giam);
        document.getElementById('thanh-tien').value = thanhTien;
      });
    }
  });

  // ===== Load dropdowns for modal =====
  function loadDropdowns() {
    // Load dat-phong (bookings)
    fetch('/api/dat-phong', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) return;
        var sel = document.getElementById('ma-dat-phong');
        // Keep first option
        sel.innerHTML = '<option value="">-- Chọn đặt phòng --</option>';
        res.data.forEach(function (dp) {
          var opt = document.createElement('option');
          opt.value = dp.MaDatPhong;
          opt.textContent = 'DP' + String(dp.MaDatPhong).padStart(3, '0') + ' - ' + (dp.TenKhachHang || '') + ' (' + (dp.TrangThai || '') + ')';
          sel.appendChild(opt);
        });
      });

    // Load nhan-vien (staff)
    fetch('/api/nhan-vien', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) return;
        var sel = document.getElementById('ma-nhan-vien');
        sel.innerHTML = '<option value="">-- Chọn nhân viên --</option>';
        res.data.forEach(function (nv) {
          var opt = document.createElement('option');
          opt.value = nv.MaNhanVien;
          opt.textContent = (nv.TenNhanVien || '') + ' - ' + (nv.ChucVu || '');
          sel.appendChild(opt);
        });
      });
  }

  // ===== Save Invoice =====
  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var maDatPhong = document.getElementById('ma-dat-phong').value;
      var maNhanVien = document.getElementById('ma-nhan-vien').value;
      var tongTienPhong = document.getElementById('tong-tien-phong').value;
      var tongTienDichVu = document.getElementById('tong-tien-dv').value;
      var tongTienGiam = document.getElementById('tong-tien-giam').value;
      var thanhTien = document.getElementById('thanh-tien').value;
      var hinhThuc = document.getElementById('hinh-thuc-tt').value;

      if (!maDatPhong || !maNhanVien) {
        showToast('Vui long chon dat phong va nhan vien!', 'error');
        return;
      }

      var body = {
        MaDatPhong: Number(maDatPhong),
        MaNhanVien: Number(maNhanVien),
        TongTienPhong: Number(tongTienPhong) || 0,
        TongTienDichVu: Number(tongTienDichVu) || 0,
        TongTienGiam: Number(tongTienGiam) || 0,
        ThanhTien: Number(thanhTien) || 0,
        HinhThucThanhToan: hinhThuc
      };

      fetch('/api/hoa-don', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            showToast('Lap hoa don thanh cong!', 'success');
            closeModal();
            loadInvoices();
          } else {
            showToast(res.message || 'Co loi xay ra', 'error');
          }
        });
    });
  }

  // ===== Modal Open/Close =====
  function resetForm() {
    if (form) form.reset();
  }

  function closeModal() {
    if (modal) modal.classList.remove('active');
    resetForm();
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      resetForm();
      loadDropdowns();
      if (modal) modal.classList.add('active');
    });
  }

  document.querySelectorAll('.modal-close').forEach(function (btn) {
    btn.addEventListener('click', closeModal);
  });

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }
});
