// Danh Gia (Reviews) - HAN Hotel Admin
// Load + Filter + Add + Delete danh gia tu API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('#reviewTable tbody');
  var allReviews = [];
  var currentFilter = 'all';

  // ===== Stars helper =====
  function starsHtml(n) {
    var full = n || 0;
    var empty = 5 - full;
    var html = '';
    for (var i = 0; i < full; i++) html += '★';
    for (var j = 0; j < empty; j++) html += '<span class="empty-star">★</span>';
    return html;
  }

  // ===== Format date =====
  function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  // ===== Update summary =====
  function updateSummary() {
    if (allReviews.length === 0) {
      document.querySelector('.review-score-number').textContent = '0';
      document.querySelector('.review-score-count').textContent = 'Chưa có đánh giá';
      return;
    }
    var total = 0;
    var counts = [0, 0, 0, 0, 0]; // index 0 = 1 star, index 4 = 5 stars
    allReviews.forEach(function (dg) {
      var d = dg.DiemSo || 0;
      total += d;
      if (d >= 1 && d <= 5) counts[d - 1]++;
    });
    var avg = (total / allReviews.length).toFixed(1);
    document.querySelector('.review-score-number').textContent = avg;
    document.querySelector('.review-score-count').textContent = 'Từ ' + allReviews.length + ' đánh giá';

    // Update bars
    var barRows = document.querySelectorAll('.review-bar-row');
    for (var i = 0; i < 5; i++) {
      var pct = allReviews.length > 0 ? Math.round((counts[4 - i] / allReviews.length) * 100) : 0;
      if (barRows[i]) {
        barRows[i].querySelector('.review-bar-fill').style.width = pct + '%';
        barRows[i].querySelector('.review-bar-count').textContent = counts[4 - i];
      }
    }
  }

  // ===== Load Reviews =====
  function loadReviews() {
    fetch('/api/danh-gia', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        allReviews = res.data || [];
        updateSummary();
        renderTable();
      })
      .catch(function () {
        if (tbody) tbody.innerHTML = '<tr><td colspan="7">Loi tai du lieu.</td></tr>';
      });
  }

  // ===== Render Table =====
  function renderTable() {
    var filtered = allReviews;
    if (currentFilter !== 'all') {
      var filterVal = parseInt(currentFilter, 10);
      filtered = allReviews.filter(function (dg) {
        return (dg.DiemSo || 0) === filterVal;
      });
    }

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7">Khong co danh gia nao.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (dg, i) {
      return '<tr data-rating="' + (dg.DiemSo || 0) + '">' +
        '<td>' + (i + 1) + '</td>' +
        '<td><strong>' + (dg.TenKhachHang || '') + '</strong></td>' +
        '<td>' + (dg.SoPhong || '') + '</td>' +
        '<td><div class="review-stars">' + starsHtml(dg.DiemSo) + ' (' + (dg.DiemSo || 0) + ')</div></td>' +
        '<td class="review-content-cell">' + (dg.NoiDung || '') + '</td>' +
        '<td>' + formatDate(dg.NgayDanhGia) + '</td>' +
        '<td>' +
          '<div class="admin-table-actions">' +
            '<button class="admin-table-action-btn view" title="Xem chi tiết">👁️</button>' +
            '<button class="admin-table-action-btn delete btn-delete-review" data-id="' + dg.MaDanhGia + '" title="Xóa">🗑️</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');

    bindDelete();
    bindView();
  }

  loadReviews();

  // ===== Filter by Rating =====
  var filterBtns = document.querySelectorAll('.review-filter');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-rating') || 'all';
      renderTable();
    });
  });

  // ===== Search =====
  var searchInput = document.getElementById('searchReview');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var keyword = searchInput.value.toLowerCase();
      var rows = tbody.querySelectorAll('tr');
      rows.forEach(function (row) {
        var text = row.textContent.toLowerCase();
        row.style.display = text.indexOf(keyword) !== -1 ? '' : 'none';
      });
      if (keyword.length > 0) {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        filterBtns[0].classList.add('active');
        currentFilter = 'all';
      }
    });
  }

  // ===== Delete =====
  function bindDelete() {
    document.querySelectorAll('.btn-delete-review').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Xoa danh gia nay?')) return;
        var id = this.dataset.id;
        fetch('/api/danh-gia/' + id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res.success) {
              showToast('Xoa danh gia thanh cong!', 'success');
              loadReviews();
            } else {
              showToast(res.message || 'Xoa that bai', 'error');
            }
          });
      });
    });
  }

  // ===== View Detail =====
  function bindView() {
    document.querySelectorAll('.admin-table-action-btn.view').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('tr');
        var tds = row.querySelectorAll('td');
        var name = tds[1].textContent.trim();
        var room = tds[2].textContent.trim();
        var content = tds[4].textContent.trim();
        var date = tds[5].textContent.trim();
        alert(name + '\n' + room + '\n' + date + '\n\n' + content);
      });
    });
  }

  // ===== Add Review Modal =====
  var reviewModal = document.getElementById('review-modal');
  var openBtn = document.getElementById('open-add-review');
  var saveBtn = document.getElementById('btn-save-review');
  var form = document.getElementById('review-form');

  function loadDropdowns() {
    // Load khach-hang
    fetch('/api/khach-hang', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) return;
        var sel = document.getElementById('ma-khach-hang');
        sel.innerHTML = '<option value="">-- Chọn khách hàng --</option>';
        res.data.forEach(function (kh) {
          var opt = document.createElement('option');
          opt.value = kh.MaKhachHang;
          opt.textContent = (kh.TenKhachHang || '');
          sel.appendChild(opt);
        });
      });

    // Load phong
    fetch('/api/phong', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) return;
        var sel = document.getElementById('ma-phong');
        sel.innerHTML = '<option value="">-- Chọn phòng --</option>';
        res.data.forEach(function (p) {
          var opt = document.createElement('option');
          opt.value = p.MaPhong;
          opt.textContent = (p.SoPhong || '') + ' - ' + (p.TenLoaiPhong || '');
          sel.appendChild(opt);
        });
      });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var maKhachHang = document.getElementById('ma-khach-hang').value;
      var maPhong = document.getElementById('ma-phong').value;
      var diemSo = document.getElementById('diem-so').value;
      var noiDung = document.getElementById('noi-dung-dg').value.trim();

      if (!maKhachHang || !maPhong || !diemSo) {
        showToast('Vui long dien day du thong tin!', 'error');
        return;
      }

      var ds = parseInt(diemSo, 10);
      if (ds < 1 || ds > 5) {
        showToast('Diem so phai tu 1 den 5!', 'error');
        return;
      }

      var body = {
        MaKhachHang: Number(maKhachHang),
        MaPhong: Number(maPhong),
        DiemSo: ds,
        NoiDung: noiDung
      };

      fetch('/api/danh-gia', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            showToast('Them danh gia thanh cong!', 'success');
            closeReviewModal();
            loadReviews();
          } else {
            showToast(res.message || 'Co loi xay ra', 'error');
          }
        });
    });
  }

  function closeReviewModal() {
    if (reviewModal) reviewModal.classList.remove('active');
    if (form) form.reset();
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      if (form) form.reset();
      loadDropdowns();
      if (reviewModal) reviewModal.classList.add('active');
    });
  }

  var reviewModalClose = document.getElementById('reviewModalClose');
  var reviewModalCancel = document.getElementById('reviewModalCancel');
  if (reviewModalClose) reviewModalClose.addEventListener('click', closeReviewModal);
  if (reviewModalCancel) reviewModalCancel.addEventListener('click', closeReviewModal);
  if (reviewModal) {
    reviewModal.addEventListener('click', function (e) {
      if (e.target === reviewModal) closeReviewModal();
    });
  }
});
