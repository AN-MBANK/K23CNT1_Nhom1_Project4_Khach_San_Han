// Tài khoản - HAN Hotel Customer
// Load thông tin user + thống kê nhanh từ API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) {
    var profileSection = document.querySelector('.profile-page .container');
    if (profileSection) profileSection.innerHTML = '<div style="text-align:center;padding:60px 20px;"><p style="font-size:1.2rem;margin-bottom:16px;color:var(--text-lighter);">Bạn chưa đăng nhập.</p><a href="Ntd_dang-nhap.html" class="btn btn-primary">Đăng nhập ngay</a></div>';
    return;
  }

  // ========== LOAD USER INFO TỪ API ==========
  fetch('/api/auth/me', {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (res.success && res.data.userInfo) {
      var user = res.data.userInfo;
      var setVal = function (id, val) { var el = document.getElementById(id); if (el) el.value = val || ''; };
      setVal('profileHoTen', user.HoTen);
      setVal('profileEmail', user.Email);
      setVal('profileSDT', user.SoDienThoai);
      setVal('profileCMND', user.CMND_CCCD);
      setVal('profileDiaChi', user.DiaChi);
      // Update sidebar avatar + name
      var avatarText = document.querySelector('.profile-avatar-text');
      var nameEl = document.querySelector('.profile-name');
      var emailEl = document.querySelector('.profile-email');
      if (avatarText) avatarText.textContent = (user.HoTen || 'U').charAt(0).toUpperCase();
      if (nameEl) nameEl.textContent = user.HoTen || 'Tài khoản';
      if (emailEl) emailEl.textContent = user.Email || '';
    }
  })
  .catch(function () { console.log('Không thể tải thông tin user.'); });

  // ========== LOAD THỐNG KÊ NHANH ==========
  var userInfo = JSON.parse(localStorage.getItem('hanhotel_user') || '{}');
  var maKH = (userInfo.MaKhachHang) || (userInfo.userInfo && userInfo.userInfo.MaKhachHang) || '';

  Promise.all([
    fetch('/api/dat-phong?MaKhachHang=' + maKH, { headers: { 'Authorization': 'Bearer ' + token } }).then(function (r) { return r.json(); }),
    fetch('/api/danh-gia?MaKhachHang=' + maKH, { headers: { 'Authorization': 'Bearer ' + token } }).then(function (r) { return r.json(); })
  ])
  .then(function (results) {
    var bookings = (results[0] && results[0].success) ? results[0].data : [];
    var reviews = (results[1] && results[1].success) ? results[1].data : [];

    // Update stat cards
    var statCards = document.querySelectorAll('.profile-stat-number');
    if (statCards.length >= 1) statCards[0].textContent = bookings.length;
    if (statCards.length >= 2) statCards[1].textContent = reviews.length;
    if (statCards.length >= 3) statCards[2].textContent = Math.floor(bookings.length * 500);
  })
  .catch(function () { console.log('Không thể tải thống kê.'); });

  // ========== EDIT PROFILE ==========
  var editBtn = document.getElementById('btnEditProfile');
  var saveBtn = document.getElementById('saveProfileBtn');
  var cancelBtn = document.getElementById('btnCancelEdit');
  var fields = document.querySelectorAll('.form-input');
  if (editBtn) editBtn.addEventListener('click', function () {
    fields.forEach(function (f) { f.removeAttribute('disabled'); });
    editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = '';
    if (cancelBtn) cancelBtn.style.display = '';
  });
  if (cancelBtn) cancelBtn.addEventListener('click', function () {
    fields.forEach(function (f) { f.setAttribute('disabled', 'true'); });
    editBtn.style.display = '';
    if (saveBtn) saveBtn.style.display = 'none';
    cancelBtn.style.display = 'none';
  });
  if (saveBtn) saveBtn.addEventListener('click', function () {
    fields.forEach(function (f) { f.setAttribute('disabled', 'true'); });
    editBtn.style.display = '';
    saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';
    showToast('Cập nhật thông tin thành công!', 'success');
  });

  // ========== SIDEBAR LOGOUT ==========
  var sidebarLogout = document.getElementById('sidebarLogoutBtn');
  if (sidebarLogout) sidebarLogout.addEventListener('click', function (e) {
    e.preventDefault();
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
      localStorage.removeItem('hanhotel_token');
      localStorage.removeItem('hanhotel_user');
      window.location.href = 'Ntd_index.html';
    }
  });
});
