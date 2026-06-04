// Dịch vụ - HAN Hotel Customer
// Load dịch vụ THẬT từ Backend API

document.addEventListener('DOMContentLoaded', function () {
  var serviceGrid = document.querySelector('.services-grid') || document.querySelector('.home-services-grid');

  // ========== LOAD DICH VU TỪ API ==========
  fetch('/api/dich-vu')
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res.success || !serviceGrid) return;
      if (res.data.length === 0) { serviceGrid.innerHTML = '<p>Không có dịch vụ nào.</p>'; return; }

      var iconMap = { 'Nhà hàng': '🍽️', 'Spa': '💆', 'Hồ bơi': '🏊', 'Gym': '🏋️', 'Massage': '💆', 'Fitness': '🏋️' };
      var imgMap = { 'Nhà hàng': '../images/service-restaurant.png', 'Spa': '../images/service-spa.png', 'Hồ bơi': '../images/service-pool.png', 'Gym': '../images/service-gym.png', 'Massage': '../images/service-spa.png', 'Fitness': '../images/service-gym.png' };

      serviceGrid.innerHTML = res.data.map(function (dv) {
        var icon = '🛎️';
        for (var key in iconMap) { if (dv.TenDichVu.indexOf(key) >= 0) { icon = iconMap[key]; break; } }
        var img = '../images/service-restaurant.png';
        for (var key2 in imgMap) { if (dv.TenDichVu.indexOf(key2) >= 0) { img = imgMap[key2]; break; } }
        return '<article class="service-card" data-category="' + (dv.TenDichVu || 'other') + '">' +
          '<div class="service-card-image"><img src="' + img + '" alt="' + dv.TenDichVu + '" loading="lazy"></div>' +
          '<div class="service-card-content">' +
            '<span class="service-card-icon">' + icon + '</span>' +
            '<h3 class="service-card-title">' + dv.TenDichVu + '</h3>' +
            '<p class="service-card-desc">' + (dv.MoTa || '') + '</p>' +
            '<p class="service-card-price">' + Number(dv.DonGia).toLocaleString('vi-VN') + ' VNĐ/' + (dv.DonViTinh || 'lần') + '</p>' +
            '<button class="btn btn-outline btn-sm service-detail-btn" data-name="' + dv.TenDichVu + '" data-price="' + dv.DonGia + '" data-desc="' + (dv.MoTa || '') + '" data-unit="' + (dv.DonViTinh || 'lần') + '">Xem chi tiết</button>' +
          '</div>' +
        '</article>';
      }).join('');

      // Re-bind events after rendering
      bindFilterButtons();
      bindDetailButtons();
    })
    .catch(function () { console.log('Không thể tải dịch vụ từ server.'); });

  // ========== FILTER BUTTONS ==========
  function bindFilterButtons() {
    var filterBtns = document.querySelectorAll('.service-filter-btn');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var category = this.dataset.category;
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');
        document.querySelectorAll('.service-card').forEach(function (card) {
          card.style.display = (category === 'all' || card.dataset.category === category) ? '' : 'none';
        });
      });
    });
  }
  bindFilterButtons();

  // ========== DETAIL MODAL ==========
  function bindDetailButtons() {
    var modal = document.getElementById('serviceModal');
    var modalClose = document.getElementById('modalClose');
    var modalBody = document.getElementById('modalBody');

    document.querySelectorAll('.service-detail-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (modalBody) {
          modalBody.innerHTML = '<h2>' + this.dataset.name + '</h2>' +
            '<p class="service-modal-price">' + Number(this.dataset.price).toLocaleString('vi-VN') + ' VNĐ/' + this.dataset.unit + '</p>' +
            '<p class="service-modal-desc">' + this.dataset.desc + '</p>' +
            '<button class="btn btn-primary" onclick="alert(\'Đặt dịch vụ thành công!\');this.closest(\'.modal\').classList.remove(\'open\');">Đặt dịch vụ</button>';
        }
        if (modal) modal.classList.add('open');
      });
    });

    if (modalClose) modalClose.addEventListener('click', function () { if (modal) modal.classList.remove('open'); });
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
  }
  bindDetailButtons();
});
