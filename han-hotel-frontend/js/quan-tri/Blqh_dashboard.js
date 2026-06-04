// Dashboard - HAN Hotel Admin
// Load thống kê THẬT từ Backend API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  // ========== LOAD STATS TỪ API ==========
  fetch('/api/dashboard/stats', {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(function (r) { return r.json(); })
  .then(function (res) {
    if (!res.success) return;
    var d = res.data;

    // Update stat cards
    var statCards = document.querySelectorAll('.stat-card h3');
    if (statCards.length >= 4) {
      statCards[0].textContent = d.totalRooms;
      statCards[1].textContent = d.todayBookings;
      statCards[2].textContent = Number(d.revenue).toLocaleString('vi-VN') + 'đ';
      statCards[3].textContent = d.newCustomers;
    }

    // Update room status
    if (d.roomStatus) {
      d.roomStatus.forEach(function (s) {
        var card = document.querySelector('.status-card.' + getStatusKey(s.TrangThai));
        if (card) {
          var countEl = card.querySelector('.count');
          if (countEl) countEl.textContent = s.SoLuong;
        }
      });
    }

    // Revenue chart
    if (d.monthlyRevenue && d.monthlyRevenue.length > 0) {
      renderChart(d.monthlyRevenue);
    }

    // Recent bookings table
    if (d.recentBookings) {
      var tbody = document.querySelector('.recent-bookings tbody');
      if (tbody) {
        tbody.innerHTML = d.recentBookings.map(function (b) {
          var statusClass = 'badge-gray';
          if (b.TrangThai === 'Đang lưu trú') statusClass = 'badge-green';
          else if (b.TrangThai === 'Đã xác nhận') statusClass = 'badge-blue';
          else if (b.TrangThai === 'Chờ xác nhận') statusClass = 'badge-yellow';
          else if (b.TrangThai === 'Đã hủy') statusClass = 'badge-red';
          var ngayNhan = b.NgayNhanPhong ? new Date(b.NgayNhanPhong).toLocaleDateString('vi-VN') : '';
          return '<tr><td><strong>DP' + String(b.MaDatPhong).padStart(3, '0') + '</strong></td>' +
            '<td>' + (b.TenKhachHang || '') + '</td><td>' + (b.SoPhong || '') + ' - ' + (b.TenLoaiPhong || '') + '</td>' +
            '<td>' + ngayNhan + '</td><td><span class="badge ' + statusClass + '">' + (b.TrangThai || '') + '</span></td></tr>';
        }).join('');
      }
    }

    // Active promotions
    if (d.activePromotions) {
      var promoGrid = document.querySelector('.promo-grid');
      if (promoGrid) {
        promoGrid.innerHTML = d.activePromotions.map(function (p) {
          return '<div class="promo-card"><span class="promo-code">' + p.MaCode + '</span>' +
            '<h4>' + p.TenChuongTrinh + '</h4><div class="promo-discount">-' + p.PhanTramGiam + '%</div>' +
            '<div class="promo-date">' + formatDate(p.NgayBatDau) + ' - ' + formatDate(p.NgayKetThuc) + '</div></div>';
        }).join('');
      }
    }
  })
  .catch(function () { console.log('Không thể tải thống kê từ server.'); });

  function getStatusKey(status) {
    if (!status) return '';
    if (status.indexOf('Trống') >= 0) return 'available';
    if (status.indexOf('sử dụng') >= 0 || status.indexOf('đặt') >= 0) return 'occupied';
    if (status.indexOf('bảo trì') >= 0) return 'maintenance';
    return '';
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function renderChart(data) {
    var chartContainer = document.getElementById('revenue-chart');
    if (!chartContainer) return;
    var maxVal = Math.max.apply(null, data.map(function (d) { return Number(d.DoanhThu); })) || 1;
    chartContainer.innerHTML = data.map(function (item) {
      var height = (Number(item.DoanhThu) / maxVal) * 160;
      var formatted = Number(item.DoanhThu).toLocaleString('vi-VN') + 'đ';
      return '<div class="chart-bar" style="height:' + height + 'px" data-label="' + item.Thang + '" data-value="' + formatted + '"></div>';
    }).join('');
  }
});
