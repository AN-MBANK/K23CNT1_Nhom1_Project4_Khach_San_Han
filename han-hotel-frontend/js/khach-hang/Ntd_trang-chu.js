// Trang chủ - HAN Hotel Customer
// Load dữ liệu thật từ Backend API + Animation

document.addEventListener('DOMContentLoaded', function () {
  // ========== LOAD STATS TỪ API ==========
  Promise.all([fetch('/api/phong'), fetch('/api/danh-gia')])
    .then(function (responses) { return Promise.all(responses.map(function (r) { return r.json(); })); })
    .then(function (results) {
      var statNumbers = document.querySelectorAll('.home-stat-number');
      // Stat 1: Tổng phòng
      if (results[0].success && statNumbers.length >= 1) {
        statNumbers[0].textContent = results[0].data.length + '+';
      }
      // Stat 4: Điểm đánh giá trung bình
      if (results[1].success && statNumbers.length >= 4) {
        var reviews = results[1].data;
        if (reviews.length > 0) {
          var total = reviews.reduce(function (sum, r) { return sum + r.DiemSo; }, 0);
          var avg = (total / reviews.length).toFixed(1);
          statNumbers[3].textContent = avg;
        } else {
          statNumbers[3].textContent = '0.0';
        }
      }
    })
    .catch(function () { /* fallback: giữ data mặc định trong HTML */ });

  // ========== LOAD LOAI PHONG TỪ API ==========
  fetch('/api/loai-phong')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res.success) return;
      var grid = document.querySelector('.home-rooms-grid');
      if (!grid || res.data.length === 0) return;

      var imageMap = {
        'Standard': '../images/room-standard.png',
        'Superior': '../images/room-superior.png',
        'Deluxe': '../images/room-deluxe.png',
        'Suite': '../images/room-suite.png'
      };

      grid.innerHTML = res.data.map(function (lp) {
        var img = imageMap[lp.TenLoaiPhong] || '../images/room-standard.png';
        var badgeClass = lp.TenLoaiPhong === 'Suite' ? 'badge-premium' : '';
        return '<article class="home-room-card">' +
          '<div class="home-room-card-image">' +
            '<img src="' + img + '" alt="' + lp.TenLoaiPhong + '" loading="lazy">' +
            '<span class="home-room-card-badge ' + badgeClass + '">' + lp.TenLoaiPhong + '</span>' +
          '</div>' +
          '<div class="home-room-card-content">' +
            '<h3 class="home-room-card-title">Phòng ' + lp.TenLoaiPhong + '</h3>' +
            '<p class="home-room-card-desc">' + (lp.MoTa || 'Phòng nghỉ cao cấp tại HAN Hotel') + '</p>' +
            '<div class="home-room-card-amenities">' +
              '<span class="amenity-icon">📶</span><span class="amenity-icon">📺</span>' +
              '<span class="amenity-icon">❄️</span><span class="amenity-icon">🍸</span>' +
            '</div>' +
            '<div class="home-room-card-footer">' +
              '<div class="home-room-card-price">' +
                '<span class="price-amount">' + Number(lp.DonGia).toLocaleString('vi-VN') + '</span>' +
                '<span class="price-unit">VNĐ/đêm</span>' +
              '</div>' +
              '<a href="Ntd_phong.html" class="btn btn-outline btn-sm">Xem chi tiết</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('');

      initScrollReveal();
    })
    .catch(function () { /* fallback: giữ data demo */ });

  // ========== LOAD DICH VU TỪ API ==========
  fetch('/api/dich-vu')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res.success) return;
      var grid = document.querySelector('.home-services-grid');
      if (!grid || res.data.length === 0) return;

      var iconMap = { 'Nhà hàng': '🍽️', 'Spa': '💆', 'Hồ bơi': '🏊', 'Gym': '🏋️', 'Massage': '💆' };
      var imgMap = { 'Nhà hàng': '../images/service-restaurant.png', 'Spa': '../images/service-spa.png', 'Hồ bơi': '../images/service-pool.png', 'Gym': '../images/service-gym.png', 'Massage': '../images/service-spa.png' };

      grid.innerHTML = res.data.map(function (dv) {
        var icon = '🛎️';
        for (var key in iconMap) { if (dv.TenDichVu.indexOf(key) >= 0) { icon = iconMap[key]; break; } }
        var img = '../images/service-restaurant.png';
        for (var key2 in imgMap) { if (dv.TenDichVu.indexOf(key2) >= 0) { img = imgMap[key2]; break; } }
        return '<article class="home-service-card">' +
          '<div class="home-service-card-image"><img src="' + img + '" alt="' + dv.TenDichVu + '" loading="lazy"></div>' +
          '<div class="home-service-card-content">' +
            '<span class="home-service-card-icon">' + icon + '</span>' +
            '<h3 class="home-service-card-title">' + dv.TenDichVu + '</h3>' +
            '<p class="home-service-card-desc">' + (dv.MoTa || '') + '</p>' +
            '<p class="home-service-card-price">Từ ' + Number(dv.DonGia).toLocaleString('vi-VN') + ' VNĐ/' + (dv.DonViTinh || 'lần') + '</p>' +
          '</div>' +
        '</article>';
      }).join('');
    })
    .catch(function () { /* fallback */ });

  // ========== ANIMATIONS (giữ nguyên) ==========
  function animateCounters() {
    var counters = document.querySelectorAll('.home-stat-number');
    counters.forEach(function (counter) {
      var text = counter.textContent;
      var hasPlus = text.includes('+');
      var target = parseFloat(text.replace(/[^0-9.]/g, ''));
      var isDecimal = text.includes('.');
      var duration = 2000;
      var startTime = null;
      function updateCount(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        progress = 1 - Math.pow(1 - progress, 3);
        var current = target * progress;
        if (isDecimal) {
          counter.textContent = current.toFixed(1) + (hasPlus ? '+' : '');
        } else {
          counter.textContent = Math.floor(current).toLocaleString('vi-VN') + (hasPlus ? '+' : '');
        }
        if (progress < 1) requestAnimationFrame(updateCount);
      }
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { requestAnimationFrame(updateCount); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.5 });
      observer.observe(counter);
    });
  }
  animateCounters();

  function initScrollReveal() {
    var els = document.querySelectorAll('.home-room-card, .home-service-card, .home-review-card, .home-stat-item');
    els.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          setTimeout(function () { entry.target.style.opacity = '1'; entry.target.style.transform = 'translateY(0)'; }, i * 100);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    els.forEach(function (el) { obs.observe(el); });
  }
  initScrollReveal();

  var heroBg = document.querySelector('.home-hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', function () {
      if (window.scrollY < 800) heroBg.style.transform = 'translateY(' + (window.scrollY * 0.3) + 'px)';
    });
  }
});
