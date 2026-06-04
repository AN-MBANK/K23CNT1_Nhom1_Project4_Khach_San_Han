// Theo dõi lịch đặt - HAN Hotel Customer
// Load các booking đang chờ xác nhận / đã xác nhận / đang lưu trú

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
  var trackingList = document.getElementById('trackingList');
  if (!trackingList) return;

  fetch(API_BASE_URL + '/api/dat-phong?MaKhachHang=' + (maKhachHang || ''), {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (!res.success || !res.data) {
      trackingList.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-lighter);">Không thể tải dữ liệu.</div>';
      return;
    }

    var bookings = res.data.filter(function (dp) {
      return dp.TrangThai === 'Chờ xác nhận' || dp.TrangThai === 'Đã xác nhận' || dp.TrangThai === 'Đang lưu trú';
    });

    if (bookings.length === 0) {
      trackingList.innerHTML =
        '<div style="text-align:center;padding:60px 20px;">' +
          '<p style="font-size:3rem;margin-bottom:16px;">📭</p>' +
          '<p style="font-size:1.1rem;color:var(--text);margin-bottom:8px;">Không có đặt phòng nào đang diễn ra</p>' +
          '<p style="color:var(--text-lighter);margin-bottom:20px;">Bạn chưa có đặt phòng đang chờ hoặc đang lưu trú.</p>' +
          '<a href="Ntd_dat-phong.html" class="btn btn-primary">Đặt phòng ngay</a>' +
        '</div>';
      return;
    }

    trackingList.innerHTML = bookings.map(function (dp) {
      var checkin = dp.NgayNhanPhong ? new Date(dp.NgayNhanPhong).toLocaleDateString('vi-VN') : '';
      var checkout = dp.NgayTraPhong ? new Date(dp.NgayTraPhong).toLocaleDateString('vi-VN') : '';
      var statusColor = '#f59e0b';
      var statusBg = 'rgba(245,158,11,0.1)';
      var statusIcon = '⏳';
      if (dp.TrangThai === 'Đã xác nhận') { statusColor = '#c8a951'; statusBg = 'rgba(200,169,81,0.1)'; statusIcon = '✅'; }
      if (dp.TrangThai === 'Đang lưu trú') { statusColor = '#28a745'; statusBg = 'rgba(40,167,69,0.1)'; statusIcon = '🏨'; }
      var canCancel = dp.TrangThai === 'Chờ xác nhận';
      var borderColor = 'var(--primary)';
      if (dp.TrangThai === 'Đang lưu trú') borderColor = '#28a745';
      if (dp.TrangThai === 'Đã xác nhận') borderColor = '#c8a951';

      return '<div style="padding:20px;background:var(--bg);border-radius:var(--radius-lg);box-shadow:var(--shadow);margin-bottom:16px;border-left:4px solid ' + borderColor + ';">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">' +
          '<div>' +
            '<h3 style="font-weight:700;font-size:1rem;color:var(--dark);margin:0 0 6px;">DP' + String(dp.MaDatPhong).padStart(4, '0') + '</h3>' +
            '<p style="font-size:0.9rem;color:var(--text);margin:0 0 4px;">' + (dp.SoPhong || '') + ' · ' + (dp.TenLoaiPhong || '') + '</p>' +
            '<p style="font-size:0.85rem;color:var(--text-lighter);margin:0;">📅 Nhận: ' + checkin + ' &nbsp;→&nbsp; Trả: ' + checkout + '</p>' +
          '</div>' +
          '<span style="display:inline-flex;align-items:center;gap:4px;padding:6px 14px;border-radius:20px;font-size:0.82rem;font-weight:600;color:' + statusColor + ';background:' + statusBg + ';">' + statusIcon + ' ' + dp.TrangThai + '</span>' +
        '</div>' +
        (dp.MaCode ? '<p style="font-size:0.82rem;color:var(--primary);margin:10px 0 0;">🏷️ Mã khuyến mãi: <strong>' + dp.MaCode + '</strong>' + (dp.PhanTramGiam ? ' (giảm ' + dp.PhanTramGiam + '%)' : '') + '</p>' : '') +
        (canCancel ? '<div style="margin-top:14px;display:flex;gap:8px;">' +
          '<button class="cancel-booking-btn" data-id="' + dp.MaDatPhong + '" style="color:var(--danger);border:1px solid var(--danger);background:none;padding:6px 20px;border-radius:8px;cursor:pointer;font-size:0.85rem;font-weight:500;transition:all 0.2s;">Hủy đặt phòng</button>' +
        '</div>' : '') +
      '</div>';
    }).join('');

    // Bind cancel
    trackingList.querySelectorAll('.cancel-booking-btn').forEach(function (btn) {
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
    trackingList.innerHTML = '<div style="text-align:center;padding:40px;color:var(--danger);">Lỗi kết nối server.</div>';
  });
});
