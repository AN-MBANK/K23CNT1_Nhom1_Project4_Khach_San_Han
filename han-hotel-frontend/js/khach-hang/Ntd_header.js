// Header - HAN Hotel Customer
// Xử lý mobile menu, sticky header, scroll effects, login state

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('mobileToggle');
  var nav = document.getElementById('mainNav');
  var menu = document.getElementById('mobileMenu');
  var overlay = document.getElementById('mobileOverlay');
  var header = document.getElementById('header');

  // ========== LOGIN STATE MANAGEMENT ==========
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('hanhotel_user') || 'null');
    } catch (e) { return null; }
  }

  function updateHeaderForAuth() {
    var user = getUser();
    var headerActions = document.querySelector('.header-actions');
    var mobileMenuActions = document.querySelector('.mobile-menu-actions');
    if (!user) return;

    // === CẬP NHẬT DESKTOP HEADER ===
    if (headerActions) {
      headerActions.innerHTML =
        '<div class="header-user-menu" id="headerUserMenu">' +
          '<button class="btn btn-user" id="userMenuBtn">' +
            '<span class="header-user-avatar">' + (user.HoTen || user.TenDangNhap || 'U').charAt(0).toUpperCase() + '</span>' +
            '<span class="header-user-name">' + (user.HoTen || user.TenDangNhap || 'Tài khoản') + '</span>' +
            '<span class="header-user-arrow">▾</span>' +
          '</button>' +
          '<div class="header-dropdown" id="userDropdown">' +
            '<a href="Ntd_tai-khoan.html" class="header-dropdown-item">👤 Tài khoản của tôi</a>' +
            '<a href="Ntd_lich-su.html" class="header-dropdown-item">📋 Lịch sử đặt phòng</a>' +
            '<a href="Ntd_danh-gia.html" class="header-dropdown-item">⭐ Đánh giá của tôi</a>' +
            '<a href="Ntd_theo-doi.html" class="header-dropdown-item">📅 Theo dõi đặt phòng</a>' +
            '<div class="header-dropdown-divider"></div>' +
            '<button class="header-dropdown-item header-dropdown-logout" id="logoutBtn">🚪 Đăng xuất</button>' +
          '</div>' +
        '</div>';

      // Dropdown toggle
      var userMenuBtn = document.getElementById('userMenuBtn');
      var userDropdown = document.getElementById('userDropdown');
      if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          userDropdown.classList.toggle('show');
        });
        document.addEventListener('click', function (e) {
          if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
            userDropdown.classList.remove('show');
          }
        });
      }

      // Logout button
      var logoutBtn = document.getElementById('logoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          localStorage.removeItem('hanhotel_token');
          localStorage.removeItem('hanhotel_user');
          window.location.href = 'Ntd_index.html';
        });
      }
    }

    // === CẬP NHẬT MOBILE MENU ===
    if (mobileMenuActions) {
      mobileMenuActions.innerHTML =
        '<a href="Ntd_tai-khoan.html" class="btn btn-outline btn-block">👤 Tài khoản</a>' +
        '<button class="btn btn-primary btn-block mobile-logout-btn" id="mobileLogoutBtn">🚪 Đăng xuất</button>';

      var mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
      if (mobileLogoutBtn) {
        mobileLogoutBtn.addEventListener('click', function () {
          localStorage.removeItem('hanhotel_token');
          localStorage.removeItem('hanhotel_user');
          window.location.href = 'Ntd_index.html';
        });
      }
    }
  }

  // Chạy cập nhật header khi page load
  updateHeaderForAuth();

  // ========== MOBILE MENU TOGGLE ==========
  if (toggle && menu && overlay) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('active');
      menu.classList.toggle('open');
      overlay.classList.toggle('show');
      document.body.classList.toggle('no-scroll');
    });

    overlay.addEventListener('click', function () {
      toggle.classList.remove('active');
      menu.classList.remove('open');
      overlay.classList.remove('show');
      document.body.classList.remove('no-scroll');
    });

    // Close menu on link click
    var links = menu.querySelectorAll('.mobile-menu-link');
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        overlay.classList.remove('show');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // ========== STICKY HEADER ON SCROLL ==========
  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // ========== HIGHLIGHT CURRENT NAV ITEM ==========
  var currentPage = window.location.pathname.split('/').pop() || 'Ntd_index.html';
  var navItems = document.querySelectorAll('.header-nav-item');
  navItems.forEach(function (item) {
    var href = item.getAttribute('href');
    if (href === currentPage) {
      item.classList.add('header-nav-item--active');
    } else {
      item.classList.remove('header-nav-item--active');
    }
  });

  // Highlight mobile menu item
  var mobileLinks = document.querySelectorAll('.mobile-menu-link');
  mobileLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('mobile-menu-link--active');
    } else {
      link.classList.remove('mobile-menu-link--active');
    }
  });
});
