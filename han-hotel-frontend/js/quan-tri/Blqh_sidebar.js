// Sidebar toggle - HAN Hotel Admin
// Supports both old (.sidebar) and new (.admin-sidebar) class names
document.addEventListener('DOMContentLoaded', function () {
  // ========== AUTH GUARD: Kiểm tra token admin ==========
  var token = localStorage.getItem('hanhotel_token');
  var user = null;
  try { user = JSON.parse(localStorage.getItem('hanhotel_user') || 'null'); } catch (e) {}
  if (!token || !user || (user.MaVaiTro !== 1 && user.MaVaiTro !== 2)) {
    window.location.href = '/admin';
    return;
  }

  // ========== Hiển thị tên admin trong sidebar ==========
  var adminNameEl = document.querySelector('.sidebar-user span');
  if (adminNameEl && user.userInfo && user.userInfo.HoTen) {
    adminNameEl.textContent = '👤 ' + user.userInfo.HoTen;
  } else if (adminNameEl) {
    adminNameEl.textContent = '👤 ' + (user.TenDangNhap || 'Admin');
  }

  // ========== LOGOUT: Xóa token rồi mới redirect ==========
  var logoutLinks = document.querySelectorAll('.sidebar-user a, a[href="Blqh_dang-nhap.html"]');
  logoutLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('hanhotel_token');
      localStorage.removeItem('hanhotel_user');
      window.location.href = '/admin';
    });
  });

  // ========== SIDEBAR TOGGLE ==========
  // Try new class names first, then fallback to old ones
  var toggle = document.querySelector('.admin-sidebar-toggle') || document.querySelector('.sidebar-toggle');
  var sidebar = document.querySelector('.admin-sidebar') || document.querySelector('.sidebar');
  var overlay = document.querySelector('.admin-sidebar-overlay') || document.querySelector('.sidebar-overlay');

  if (toggle && sidebar) {
    toggle.addEventListener('click', function () {
      sidebar.classList.toggle('mobile-open');
      sidebar.classList.toggle('open'); // old class support
      if (overlay) {
        overlay.classList.toggle('active');
        overlay.classList.toggle('show'); // old class support
      }
    });
  }

  if (overlay) {
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('mobile-open');
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
      overlay.classList.remove('show');
    });
  }

  // Close sidebar on nav click (mobile)
  var menuItems = document.querySelectorAll('.admin-sidebar-nav-item, .menu-item');
  menuItems.forEach(function (item) {
    item.addEventListener('click', function () {
      if (window.innerWidth <= 992) {
        sidebar.classList.remove('mobile-open');
        sidebar.classList.remove('open');
        if (overlay) {
          overlay.classList.remove('active');
          overlay.classList.remove('show');
        }
      }
    });
  });

  // Sidebar collapse toggle (desktop)
  var collapseToggle = document.querySelector('.admin-sidebar-toggle');
  if (collapseToggle && sidebar && window.innerWidth > 992) {
    collapseToggle.addEventListener('click', function () {
      sidebar.classList.toggle('collapsed');
      var mainContent = document.querySelector('.admin-main');
      if (mainContent) {
        mainContent.classList.toggle('sidebar-collapsed');
      }
    });
  }
});