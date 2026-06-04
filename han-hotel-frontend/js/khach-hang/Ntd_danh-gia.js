// Đánh giá của tôi - HAN Hotel Customer
// Load danh sách đánh giá từ API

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
  var reviewsList = document.querySelector('.profile-reviews-list');
  var reviewsCount = document.querySelector('.profile-section-count');
  if (!reviewsList) return;

  fetch(API_BASE_URL + '/api/danh-gia?MaKhachHang=' + (maKhachHang || ''), {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (!res.success || !res.data) {
      reviewsList.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-lighter);">Không thể tải dữ liệu.</div>';
      return;
    }

    var reviews = res.data;
    if (reviewsCount) reviewsCount.textContent = reviews.length + ' đánh giá';

    if (reviews.length === 0) {
      reviewsList.innerHTML =
        '<div style="text-align:center;padding:60px 20px;">' +
          '<p style="font-size:3rem;margin-bottom:16px;">⭐</p>' +
          '<p style="font-size:1.1rem;color:var(--text);margin-bottom:8px;">Chưa có đánh giá nào</p>' +
          '<p style="color:var(--text-lighter);margin-bottom:20px;">Bạn chưa đánh giá phòng nào tại HAN Hotel.</p>' +
          '<a href="Ntd_phong.html" class="btn btn-primary">Xem phòng</a>' +
        '</div>';
      return;
    }

    reviewsList.innerHTML = reviews.map(function (dg) {
      var stars = '';
      for (var i = 0; i < 5; i++) {
        stars += i < dg.DiemSo ? '★' : '☆';
      }
      var ngayDG = dg.NgayDanhGia ? new Date(dg.NgayDanhGia).toLocaleDateString('vi-VN') : '';
      return '<article class="profile-review-item">' +
        '<div class="profile-review-header">' +
          '<div class="profile-review-info">' +
            '<h3 class="profile-review-room">Phòng ' + (dg.SoPhong || '') + '</h3>' +
            '<p class="profile-review-date">' + ngayDG + '</p>' +
          '</div>' +
          '<div class="profile-review-stars" style="color:var(--warning);font-size:1rem;">' + stars + '</div>' +
        '</div>' +
        '<p class="profile-review-text">' + (dg.NoiDung || '(Không có nhận xét)') + '</p>' +
      '</article>';
    }).join('');
  })
  .catch(function () {
    reviewsList.innerHTML = '<div style="text-align:center;padding:40px;color:var(--danger);">Lỗi kết nối server.</div>';
  });
});
