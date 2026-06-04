// Lịch sử đặt phòng - HAN Hotel Customer
// Load toàn bộ bookings của user

document.addEventListener('DOMContentLoaded', function () {
  var token = Auth.getToken();
  if (!token) {
    document.querySelector('.profile-page .container').innerHTML =
      '<div style="text-align:center;padding:60px 20px;">' +
        '<p style="font-size:1.2rem;margin-bottom:16px;color:var(--text-lighter);">Bạn chưa đăng nhập.</p>' +
        '<a href="Ntd_dang-nhap.html" class="btn btn-primary">Đăng nhập ngay</a>' +
      '</div>';
    return;
  }

  var maKhachHang = Auth.getMaKhachHang();
  var historyTbody = document.getElementById('historyTableBody');
  if (!historyTbody) return;

  fetch(API_BASE_URL + '/api/dat-phong?MaKhachHang=' + (maKhachHang || ''), {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (!res.success || !res.data) {
      historyTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--text-lighter);">Không thể tải dữ liệu.</td></tr>';
      return;
    }

    var bookings = res.data;
    if (bookings.length === 0) {
      historyTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-lighter);">📭 Bạn chưa có đặt phòng nào.</td></tr>';
      return;
    }

    historyTbody.innerHTML = bookings.map(function (dp) {
      var statusClass = 'status-badge--cancelled';
      if (dp.TrangThai === 'Chờ xác nhận') statusClass = 'status-badge--pending';
      else if (dp.TrangThai === 'Đã xác nhận' || dp.TrangThai === 'Đang lưu trú') statusClass = 'status-badge--confirmed';
      else if (dp.TrangThai === 'Hoàn thành' || dp.TrangThai === 'Đã trả phòng') statusClass = 'status-badge--completed';
      var checkin = dp.NgayNhanPhong ? new Date(dp.NgayNhanPhong).toLocaleDateString('vi-VN') : '';
      var checkout = dp.NgayTraPhong ? new Date(dp.NgayTraPhong).toLocaleDateString('vi-VN') : '';
      var tongTien = dp.DonGia ? Number(dp.DonGia).toLocaleString('vi-VN') + 'đ' : '—';
      var canCancel = dp.TrangThai === 'Chờ xác nhận';
      return '<tr>' +
        '<td class="booking-code">DP' + String(dp.MaDatPhong).padStart(4, '0') + '</td>' +
        '<td>' + (dp.SoPhong || '') + ' - ' + (dp.TenLoaiPhong || '') + '</td>' +
        '<td>' + checkin + '</td>' +
        '<td>' + checkout + '</td>' +
        '<td><span class="status-badge ' + statusClass + '">' + (dp.TrangThai || '') + '</span></td>' +
        '<td class="booking-total">' + tongTien + '</td>' +
        '<td>' + (canCancel ? '<button class="cancel-history-btn" data-id="' + dp.MaDatPhong + '" style="color:var(--danger);background:none;border:1px solid var(--danger);padding:2px 10px;border-radius:4px;cursor:pointer;font-size:0.75rem;">Hủy</button>' : '—') + '</td>' +
      '</tr>';
    }).join('');

    historyTbody.querySelectorAll('.cancel-history-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Bạn có chắc muốn hủy đặt phòng này?')) return;
        var id = this.dataset.id;
        fetch(API_BASE_URL + '/api/dat-phong/' + id + '/trang-thai', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ TrangThai: 'Đã hủy' })
        })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) { showToast('Hủy đặt phòng thành công!', 'success'); setTimeout(function () { location.reload(); }, 1000); }
          else { showToast('Hủy thất bại: ' + (res.message || ''), 'error'); }
        });
      });
    });
  })
  .catch(function () {
    historyTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--danger);">Lỗi kết nối server.</td></tr>';
  });
});
