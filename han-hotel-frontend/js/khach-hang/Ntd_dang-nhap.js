// Đăng nhập/Đăng ký - HAN Hotel Customer
// Gọi API Backend thật để xác thực

document.addEventListener('DOMContentLoaded', function () {
  // ========== HELPER: Get token from localStorage ==========
  function getToken() {
    return localStorage.getItem('hanhotel_token');
  }
  function setToken(token) {
    localStorage.setItem('hanhotel_token', token);
  }
  function setUser(user) {
    localStorage.setItem('hanhotel_user', JSON.stringify(user));
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem('hanhotel_user')); } catch (e) { return null; }
  }
  function clearAuth() {
    localStorage.removeItem('hanhotel_token');
    localStorage.removeItem('hanhotel_user');
  }

  // ========== LOGIN FORM ==========
  var loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var username = document.getElementById('loginUsername');
      var password = document.getElementById('loginPassword');
      clearAuthErrors(loginForm);
      var errors = [];
      if (!username || username.value.trim().length < 3) { errors.push('Tên đăng nhập phải có ít nhất 3 ký tự.'); markAuthError(username); }
      if (!password || password.value.length < 6) { errors.push('Mật khẩu phải có ít nhất 6 ký tự.'); markAuthError(password); }
      if (errors.length > 0) { showAuthAlert('error', errors.join('<br>')); return; }

      // GỌI API ĐĂNG NHẬP - đúng route backend
      fetch('/api/auth/dang-nhap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          TenDangNhap: username.value.trim(),
          MatKhau: password.value
        })
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success && res.data) {
          // Login thành công - lưu token VÀ user vào localStorage
          setToken(res.data.token);

          var userData = {
            HoTen: res.data.user.userInfo ? res.data.user.userInfo.HoTen : null,
            TenDangNhap: res.data.user.TenDangNhap,
            MaVaiTro: res.data.user.MaVaiTro,
            TenVaiTro: res.data.user.TenVaiTro,
            MaTaiKhoan: res.data.user.MaTaiKhoan
          };
          setUser(userData);

          showAuthAlert('success', 'Đăng nhập thành công! Đang chuyển hướng...');

          // Redirect theo vai trò
          setTimeout(function () {
            if (res.data.user.MaVaiTro === 1) {
              // Admin -> trang quản trị
              window.location.href = '/admin';
            } else {
              // Khách hàng -> trang tài khoản
              window.location.href = '/Ntd_tai-khoan.html';
            }
          }, 1200);
        } else {
          showAuthAlert('error', res.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
        }
      })
      .catch(function () {
        showAuthAlert('error', 'Lỗi kết nối server. Vui lòng thử lại.');
      });
    });
  }

  // ========== REGISTER FORM ==========
  var registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var hoTen = document.getElementById('regHoTen');
      var email = document.getElementById('regEmail');
      var sdt = document.getElementById('regSDT');
      var cmnd = document.getElementById('regCMND');
      var password = document.getElementById('regPassword');
      var confirmPassword = document.getElementById('regConfirmPassword');
      var agreeTerms = document.getElementById('agreeTerms');

      clearAuthErrors(registerForm);
      hideAuthAlert();
      var errors = [];

      if (!hoTen || hoTen.value.trim().length < 2) { errors.push('Họ tên phải có ít nhất 2 ký tự.'); markAuthError(hoTen); }
      if (!email || !isValidEmail(email.value.trim())) { errors.push('Email không hợp lệ.'); markAuthError(email); }
      if (!sdt || !isValidPhone(sdt.value.trim())) { errors.push('Số điện thoại không hợp lệ.'); markAuthError(sdt); }
      if (!password || password.value.length < 6) { errors.push('Mật khẩu phải có ít nhất 6 ký tự.'); markAuthError(password); }
      if (!confirmPassword || confirmPassword.value !== password.value) { errors.push('Xác nhận mật khẩu không khớp.'); markAuthError(confirmPassword); }
      if (!agreeTerms || !agreeTerms.checked) { errors.push('Bạn phải đồng ý với điều khoản.'); }
      if (errors.length > 0) { showAuthAlert('error', errors.join('<br>')); return; }

      // GỌI API ĐĂNG KÝ - đúng route backend + đúng tên field (PascalCase)
      fetch('/api/auth/dang-ky', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          HoTen: hoTen.value.trim(),
          Email: email.value.trim(),
          SoDienThoai: sdt.value.trim(),
          CMND_CCCD: cmnd ? cmnd.value.trim() : '',
          TenDangNhap: email.value.trim().split('@')[0],
          MatKhau: password.value
        })
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success) {
          showAuthAlert('success', 'Đăng ký thành công! Vui lòng đăng nhập.');
          registerForm.reset();
          setTimeout(function () { window.location.href = '/Ntd_dang-nhap.html'; }, 1500);
        } else {
          showAuthAlert('error', res.message || 'Đăng ký thất bại.');
        }
      })
      .catch(function () {
        showAuthAlert('error', 'Lỗi kết nối server.');
      });
    });
  }

  // ========== PASSWORD TOGGLE ==========
  setupPasswordToggle('togglePassword', 'loginPassword');
  setupPasswordToggle('togglePassword1', 'regPassword');
  setupPasswordToggle('togglePassword2', 'regConfirmPassword');

  function setupPasswordToggle(toggleId, inputId) {
    var toggleBtn = document.getElementById(toggleId);
    var input = document.getElementById(inputId);
    if (!toggleBtn || !input) return;
    toggleBtn.addEventListener('click', function () {
      var eyeIcon = toggleBtn.querySelector('.eye-icon');
      if (input.type === 'password') { input.type = 'text'; if (eyeIcon) eyeIcon.textContent = '🙈'; }
      else { input.type = 'password'; if (eyeIcon) eyeIcon.textContent = '👁️'; }
    });
  }

  // ========== ALERT HELPERS ==========
  function showAuthAlert(type, message) {
    var alertEl = document.querySelector('.auth-alert');
    var formWrapper = document.querySelector('.auth-form-wrapper');
    if (!alertEl && formWrapper) {
      alertEl = document.createElement('div');
      alertEl.className = 'auth-alert ' + type;
      formWrapper.prepend(alertEl);
    }
    if (!alertEl) return;
    alertEl.className = 'auth-alert ' + type + ' visible';
    var iconMap = { success: '✅', error: '❌', warning: '⚠️' };
    alertEl.innerHTML = '<span class="auth-alert-icon">' + (iconMap[type] || '') + '</span><span>' + message + '</span>';
  }
  function hideAuthAlert() {
    var el = document.querySelector('.auth-alert');
    if (el) { el.className = 'auth-alert'; el.innerHTML = ''; }
  }
  function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
  function isValidPhone(phone) { return /^0\d{9,10}$/.test(phone.replace(/[\s\-\+\(\)]/g, '')); }
  function markAuthError(input) {
    if (!input) return;
    input.style.borderColor = 'var(--danger)';
    input.addEventListener('focus', function handler() { input.style.borderColor = ''; input.removeEventListener('focus', handler); });
  }
  function clearAuthErrors(form) {
    if (!form) return;
    form.querySelectorAll('input').forEach(function (input) { input.style.borderColor = ''; });
  }
});
