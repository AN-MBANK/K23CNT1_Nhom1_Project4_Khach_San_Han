// Chi tiết phòng - HAN Hotel Customer
// Load chi tiết phòng + đánh giá THẬT từ API

document.addEventListener('DOMContentLoaded', function () {
  var urlParams = new URLSearchParams(window.location.search);
  var maPhong = urlParams.get('phong') || urlParams.get('id');

  if (!maPhong) {
    // Fallback nếu không có param - hiển thị info từ HTML
    setupUI();
    return;
  }

  // ========== LOAD CHI TIET PHONG TỪ API ==========
  fetch('/api/phong/' + maPhong)
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (res.success) {
        updateRoomInfo(res.data.room);
        renderReviews(res.data.reviews);
      }
    })
    .catch(function () { console.log('Không thể tải chi tiết phòng từ server.'); });

  function updateRoomInfo(room) {
    var setImage = function (id, type) {
      var map = { Standard: '../images/room-standard.png', Superior: '../images/room-superior.png', Deluxe: '../images/room-deluxe.png', Suite: '../images/room-suite.png' };
      var img = document.getElementById(id);
      if (img) img.src = map[room.TenLoaiPhong] || map.Standard;
    };
    setImage('mainImage', room.TenLoaiPhong);

    var setText = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
    setText('roomTitle', 'Phòng ' + room.SoPhong + ' - ' + room.TenLoaiPhong);
    var priceEl = document.querySelector('.price-amount--large');
    if (priceEl) priceEl.textContent = Number(room.DonGia).toLocaleString('vi-VN');
    var typeBadge = document.querySelector('.badge-type');
    if (typeBadge) typeBadge.textContent = room.TenLoaiPhong;
  }

  function renderReviews(reviews) {
    var list = document.querySelector('.room-detail-reviews-list');
    if (!list) return;

    if (reviews.length === 0) {
      list.innerHTML = '<p style="color:#888;text-align:center;padding:20px;">Chưa có đánh giá nào cho phòng này.</p>';
      return;
    }

    // Calculate average
    var totalScore = reviews.reduce(function (sum, r) { return sum + r.DiemSo; }, 0);
    var avg = (totalScore / reviews.length).toFixed(1);
    var scoreEl = document.querySelector('.reviews-score');
    if (scoreEl) scoreEl.textContent = avg;
    var countEl = document.querySelector('.reviews-count');
    if (countEl) countEl.textContent = '(' + reviews.length + ' đánh giá)';

    list.innerHTML = reviews.map(function (r) {
      var stars = '★'.repeat(r.DiemSo) + '☆'.repeat(5 - r.DiemSo);
      var initials = (r.TenKhachHang || '??').split(' ').map(function (n) { return n[0]; }).join('').substring(0, 2).toUpperCase();
      var date = r.NgayDanhGia ? new Date(r.NgayDanhGia).toLocaleDateString('vi-VN') : '';
      return '<article class="review-item">' +
        '<div class="review-item-header">' +
          '<div class="review-item-author"><div class="review-item-avatar">' + initials + '</div>' +
          '<div><p class="review-item-name">' + (r.TenKhachHang || 'Khách hàng') + '</p><p class="review-item-date">' + date + '</p></div></div>' +
          '<div class="review-item-stars">' + stars + '</div>' +
        '</div>' +
        '<p class="review-item-text">' + (r.NoiDung || '') + '</p>' +
      '</article>';
    }).join('');
  }

  setupUI();
});

// ========== UI INTERACTIONS (giữ nguyên) ==========
function setupUI() {
  // Gallery thumbnail switching
  var mainImage = document.getElementById('mainImage');
  var thumbs = document.querySelectorAll('.gallery-thumb');
  if (mainImage && thumbs.length > 0) {
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        mainImage.src = thumb.getAttribute('data-img');
        thumbs.forEach(function (t) { t.classList.remove('gallery-thumb--active'); });
        thumb.classList.add('gallery-thumb--active');
      });
    });
  }

  // Star rating
  var starRating = document.getElementById('starRating');
  var selectedRating = 0;
  if (starRating) {
    var starBtns = starRating.querySelectorAll('.star-btn');
    starBtns.forEach(function (btn) {
      btn.addEventListener('mouseenter', function () { highlightStars(starBtns, parseInt(btn.getAttribute('data-star'))); });
      btn.addEventListener('click', function () { selectedRating = parseInt(btn.getAttribute('data-star')); highlightStars(starBtns, selectedRating); });
    });
    starRating.addEventListener('mouseleave', function () { highlightStars(starBtns, selectedRating); });
  }

  function highlightStars(buttons, rating) {
    buttons.forEach(function (b) {
      b.classList.toggle('active', parseInt(b.getAttribute('data-star')) <= rating);
    });
  }

  // Submit review
  var reviewForm = document.getElementById('reviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = document.getElementById('reviewText');
      if (selectedRating === 0) { alert('Vui lòng chọn số sao!'); return; }
      if (!text || text.value.trim().length < 10) { alert('Nội dung đánh giá tối thiểu 10 ký tự!'); return; }

      var urlParams = new URLSearchParams(window.location.search);
      var maPhong = urlParams.get('phong') || urlParams.get('id');

      var userInfo = JSON.parse(localStorage.getItem('hanhotel_user') || '{}');
      var maKH = (userInfo.MaKhachHang) || (userInfo.userInfo && userInfo.userInfo.MaKhachHang) || '';
      if (!maKH) { alert('Vui lòng đăng nhập để đánh giá!'); return; }

      fetch('/api/danh-gia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (localStorage.getItem('hanhotel_token') || '') },
        body: JSON.stringify({ MaKhachHang: parseInt(maKH), MaPhong: parseInt(maPhong), DiemSo: selectedRating, NoiDung: text.value.trim() })
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success) { alert('Cảm ơn bạn đã đánh giá!'); reviewForm.reset(); selectedRating = 0; highlightStars(starBtns, 0); location.reload(); }
        else alert(res.message || 'Gửi đánh giá thất bại.');
      })
      .catch(function () { alert('Lỗi kết nối server.'); });
    });
  }

  // Booking sidebar form
  var bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var checkin = document.getElementById('checkinDate');
      var checkout = document.getElementById('checkoutDate');
      if (!checkin || !checkin.value) { alert('Chọn ngày nhận phòng!'); return; }
      if (!checkout || !checkout.value) { alert('Chọn ngày trả phòng!'); return; }
      if (new Date(checkout.value) <= new Date(checkin.value)) { alert('Ngày trả phải sau ngày nhận!'); return; }

      window.location.href = 'Ntd_dat-phong.html?phong=' + (new URLSearchParams(window.location.search).get('phong') || '');
    });

    // Set min dates
    var today = new Date().toISOString().split('T')[0];
    var ci = document.getElementById('checkinDate');
    if (ci) ci.setAttribute('min', today);
  }
}
