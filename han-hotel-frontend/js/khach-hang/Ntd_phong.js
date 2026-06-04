// Phòng - HAN Hotel Customer
// Load danh sách phòng THẬT từ Backend API

document.addEventListener('DOMContentLoaded', function () {
  var roomGrid = document.getElementById('roomsGrid');
  var roomsPerPage = 8;
  var currentPage = 1;
  var allRooms = [];
  var filteredRooms = [];

  // ========== LOAD PHONG TỪ API ==========
  loadRooms();

  function loadRooms() {
    fetch('/api/phong')
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success) {
          allRooms = res.data;
          filteredRooms = allRooms.slice();
          renderRooms();
          renderPagination();
        } else {
          roomGrid.innerHTML = '<p>Không thể tải danh sách phòng.</p>';
        }
      })
      .catch(function () {
        roomGrid.innerHTML = '<p>Lỗi kết nối server. Vui lòng thử lại.</p>';
      });
  }

  // ========== FILTER ==========
  var btnSearch = document.getElementById('btnSearch');
  if (btnSearch) {
    btnSearch.addEventListener('click', applyFilters);
  }
  var filterSelects = document.querySelectorAll('.rooms-filter-group select');
  filterSelects.forEach(function (sel) {
    sel.addEventListener('change', applyFilters);
  });

  function applyFilters() {
    var loai = document.getElementById('filterLoaiPhong') ? document.getElementById('filterLoaiPhong').value : '';
    var gia = document.getElementById('filterGia') ? document.getElementById('filterGia').value : '';
    var nguoi = document.getElementById('filterNguoi') ? document.getElementById('filterNguoi').value : '';

    filteredRooms = allRooms.filter(function (room) {
      if (loai && room.TenLoaiPhong !== loai) return false;
      if (nguoi && room.SoNguoiToiDa < parseInt(nguoi)) return false;
      if (gia) {
        var parts = gia.split('-');
        var min = parseInt(parts[0]);
        var max = parseInt(parts[1]);
        if (Number(room.DonGia) < min || Number(room.DonGia) > max) return false;
      }
      return true;
    });

    currentPage = 1;
    renderRooms();
    renderPagination();
  }

  function getStatusClass(status) {
    switch (status) {
      case 'Trống': return 'rooms-card-status--available';
      case 'Đang sử dụng': case 'Đã đặt': return 'rooms-card-status--occupied';
      case 'Đang bảo trì': return 'rooms-card-status--maintenance';
      default: return '';
    }
  }

  function getStatusText(status) {
    switch (status) {
      case 'Trống': return 'Trống';
      case 'Đang sử dụng': return 'Đang sử dụng';
      case 'Đã đặt': return 'Đã đặt';
      case 'Đang bảo trì': return 'Đang bảo trì';
      default: return status;
    }
  }

  function getBadgeClass(type) {
    switch (type) {
      case 'Standard': return 'rooms-card-badge--standard';
      case 'Superior': return 'rooms-card-badge--superior';
      case 'Deluxe': return 'rooms-card-badge--deluxe';
      case 'Suite': return 'rooms-card-badge--suite';
      default: return '';
    }
  }

  function getImage(type) {
    var map = {
      'Standard': '../images/room-standard.png',
      'Superior': '../images/room-superior.png',
      'Deluxe': '../images/room-deluxe.png',
      'Suite': '../images/room-suite.png'
    };
    return map[type] || '../images/room-standard.png';
  }

  function renderRooms() {
    if (!roomGrid) return;
    var start = (currentPage - 1) * roomsPerPage;
    var pageRooms = filteredRooms.slice(start, start + roomsPerPage);

    if (pageRooms.length === 0) {
      roomGrid.innerHTML = '<div class="empty-state"><p>Không tìm thấy phòng phù hợp.</p></div>';
      return;
    }

    roomGrid.innerHTML = pageRooms.map(function (room) {
      var available = room.TrangThai === 'Trống';
      return '<article class="rooms-card">' +
        '<div class="rooms-card-image">' +
          '<img src="' + getImage(room.TenLoaiPhong) + '" alt="Phòng ' + room.SoPhong + '" loading="lazy">' +
          '<span class="rooms-card-badge ' + getBadgeClass(room.TenLoaiPhong) + '">' + room.TenLoaiPhong + '</span>' +
          '<span class="rooms-card-status ' + getStatusClass(room.TrangThai) + '">' + getStatusText(room.TrangThai) + '</span>' +
        '</div>' +
        '<div class="rooms-card-content">' +
          '<h3 class="rooms-card-title">Phòng ' + room.SoPhong + '</h3>' +
          '<p class="rooms-card-floor">Tầng ' + room.Tang + '</p>' +
          '<div class="rooms-card-amenities">' +
            '<span class="rooms-card-amenity">📶 WiFi</span>' +
            '<span class="rooms-card-amenity">📺 TV</span>' +
            '<span class="rooms-card-amenity">❄️ AC</span>' +
            '<span class="rooms-card-amenity">🍸 Mini bar</span>' +
          '</div>' +
          '<div class="rooms-card-footer">' +
            '<div class="rooms-card-price">' +
              '<span class="price-amount">' + Number(room.DonGia).toLocaleString('vi-VN') + '</span>' +
              '<span class="price-unit">VNĐ/đêm</span>' +
            '</div>' +
            (available
              ? '<a href="Ntd_dat-phong.html?phong=' + room.MaPhong + '" class="btn btn-primary btn-sm">Đặt phòng</a>'
              : '<a href="#" class="btn btn-primary btn-sm btn-disabled" disabled>' + getStatusText(room.TrangThai) + '</a>') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderPagination() {
    var pagination = document.querySelector('.rooms-pagination');
    if (!pagination) return;
    var totalPages = Math.ceil(filteredRooms.length / roomsPerPage);
    if (totalPages <= 1) { pagination.innerHTML = ''; return; }

    var html = '<span class="rooms-pagination-info">Hiển thị ' + ((currentPage - 1) * roomsPerPage + 1) + '-' +
      Math.min(currentPage * roomsPerPage, filteredRooms.length) + ' trong tổng số ' + filteredRooms.length + ' phòng</span>';
    html += '<div class="rooms-pagination-controls">';
    html += '<button class="rooms-pagination-btn' + (currentPage === 1 ? ' rooms-pagination-btn--disabled' : '') + '" ' +
      (currentPage === 1 ? 'disabled' : 'onclick="goPage(' + (currentPage - 1) + ')"') + '>&laquo; Trước</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button class="rooms-pagination-btn' + (i === currentPage ? ' rooms-pagination-btn--active' : '') + '" onclick="goPage(' + i + ')">' + i + '</button>';
    }
    html += '<button class="rooms-pagination-btn' + (currentPage === totalPages ? ' rooms-pagination-btn--disabled' : '') + '" ' +
      (currentPage === totalPages ? 'disabled' : 'onclick="goPage(' + (currentPage + 1) + ')"') + '>Sau &raquo;</button>';
    html += '</div>';
    pagination.innerHTML = html;
  }

  // Global function cho pagination
  window.goPage = function (page) {
    currentPage = page;
    renderRooms();
    renderPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
});
