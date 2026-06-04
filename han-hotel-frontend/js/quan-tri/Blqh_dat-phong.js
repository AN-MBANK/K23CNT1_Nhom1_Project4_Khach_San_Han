// Dat Phong (Bookings) - HAN Hotel Admin
// Load + Update trạng thái đặt phòng từ API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('#bookingTable tbody') || document.querySelector('table tbody');
  var currentFilter = '';

  // ========== LOAD DAT PHONG TỪ API ==========
  function loadBookings(filter) {
    var url = '/api/dat-phong';
    if (filter) url += '?TrangThai=' + encodeURIComponent(filter);
    fetch(url, { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        if (res.data.length === 0) { tbody.innerHTML = '<tr><td colspan="7">Không có đặt phòng nào.</td></tr>'; return; }
        tbody.innerHTML = res.data.map(function (b) {
          var statusClass = 'badge-gray';
          if (b.TrangThai === 'Chờ xác nhận') statusClass = 'badge-yellow';
          else if (b.TrangThai === 'Đã xác nhận' || b.TrangThai === 'Đang lưu trú') statusClass = 'badge-green';
          else if (b.TrangThai === 'Đã hủy') statusClass = 'badge-red';
          else if (b.TrangThai === 'Đã trả phòng') statusClass = 'badge-blue';
          var ngayNhan = b.NgayNhanPhong ? new Date(b.NgayNhanPhong).toLocaleDateString('vi-VN') : '';
          var ngayTra = b.NgayTraPhong ? new Date(b.NgayTraPhong).toLocaleDateString('vi-VN') : '';
          return '<tr>' +
            '<td><strong>DP' + String(b.MaDatPhong).padStart(3, '0') + '</strong></td>' +
            '<td>' + (b.TenKhachHang || '') + '</td>' +
            '<td>' + (b.SoPhong || '') + '</td>' +
            '<td>' + ngayNhan + '</td><td>' + ngayTra + '</td>' +
            '<td><span class="badge ' + statusClass + '">' + (b.TrangThai || '') + '</span></td>' +
            '<td><select class="form-select booking-status-select" data-id="' + b.MaDatPhong + '">' +
              '<option value="Chờ xác nhận"' + (b.TrangThai === 'Chờ xác nhận' ? ' selected' : '') + '>Chờ xác nhận</option>' +
              '<option value="Đã xác nhận"' + (b.TrangThai === 'Đã xác nhận' ? ' selected' : '') + '>Đã xác nhận</option>' +
              '<option value="Đang lưu trú"' + (b.TrangThai === 'Đang lưu trú' ? ' selected' : '') + '>Đang lưu trú</option>' +
              '<option value="Đã trả phòng"' + (b.TrangThai === 'Đã trả phòng' ? ' selected' : '') + '>Đã trả phòng</option>' +
              '<option value="Đã hủy"' + (b.TrangThai === 'Đã hủy' ? ' selected' : '') + '>Đã hủy</option>' +
            '</select></td></tr>';
        }).join('');

        // Bind status change
        document.querySelectorAll('.booking-status-select').forEach(function (sel) {
          sel.addEventListener('change', function () {
            var id = this.dataset.id;
            var newStatus = this.value;
            if (!confirm('Cập nhật trạng thái thành "' + newStatus + '"?')) { loadBookings(currentFilter); return; }
            fetch('/api/dat-phong/' + id + '/trang-thai', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
              body: JSON.stringify({ TrangThai: newStatus })
            })
            .then(function (r) { return r.json(); })
            .then(function (res) { if (res.success) loadBookings(currentFilter); else { alert(res.message); loadBookings(currentFilter); } });
          });
        });
      })
      .catch(function () { if (tbody) tbody.innerHTML = '<tr><td colspan="7">Lỗi tải dữ liệu.</td></tr>'; });
  }

  loadBookings();

  // ========== FILTER TABS ==========
  document.querySelectorAll('.filter-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-tab').forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');
      currentFilter = this.dataset.filter || '';
      loadBookings(currentFilter);
    });
  });
});
