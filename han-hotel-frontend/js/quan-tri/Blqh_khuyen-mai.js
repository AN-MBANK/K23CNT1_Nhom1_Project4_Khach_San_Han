// Khuyen Mai (Promotions) - HAN Hotel Admin
// Load + CRUD khuyen mai tu API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('table tbody');
  var editingId = null;

  // ===== Modal elements =====
  var modal = document.getElementById('promo-modal');
  var openBtn = document.getElementById('open-add-promo');
  var saveBtn = document.getElementById('btn-save-promo');
  var form = document.getElementById('promo-form');
  var modalTitle = document.getElementById('modal-title-promo');

  // ===== Date formatting helpers =====
  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  function toInputDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ===== Load Promotions =====
  function loadPromotions() {
    fetch('/api/khuyen-mai', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        if (res.data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="8">Khong co khuyen mai nao.</td></tr>';
          return;
        }
        tbody.innerHTML = res.data.map(function (km, i) {
          var statusClass = km.TrangThai === 'Đang áp dụng' ? 'badge-green' : (km.TrangThai === 'Chưa bắt đầu' ? 'badge-yellow' : 'badge-red');
          return '<tr>' +
            '<td>' + (i + 1) + '</td>' +
            '<td>' + (km.TenChuongTrinh || '') + '</td>' +
            '<td><code>' + (km.MaCode || '') + '</code></td>' +
            '<td><span style="font-weight:700;color:#f59e0b;">' + (km.PhanTramGiam || 0) + '%</span></td>' +
            '<td>' + formatDateDisplay(km.NgayBatDau) + '</td>' +
            '<td>' + formatDateDisplay(km.NgayKetThuc) + '</td>' +
            '<td><span class="badge ' + statusClass + '">' + (km.TrangThai || '') + '</span></td>' +
            '<td class="action-buttons">' +
              '<button class="btn btn-edit btn-edit-promo" data-id="' + km.MaKhuyenMai + '">Sửa</button>' +
              '<button class="btn btn-delete btn-delete-promo" data-id="' + km.MaKhuyenMai + '">Xóa</button>' +
            '</td>' +
          '</tr>';
        }).join('');
        bindDelete();
        bindEdit();
      })
      .catch(function () {
        if (tbody) tbody.innerHTML = '<tr><td colspan="8">Loi tai du lieu.</td></tr>';
      });
  }

  loadPromotions();

  // ===== Delete =====
  function bindDelete() {
    document.querySelectorAll('.btn-delete-promo').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Xoa khuyen mai nay?')) return;
        var id = this.dataset.id;
        fetch('/api/khuyen-mai/' + id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res.success) {
              showToast('Xoa khuyen mai thanh cong!', 'success');
              loadPromotions();
            } else {
              showToast(res.message || 'Xoa that bai', 'error');
            }
          });
      });
    });
  }

  // ===== Edit =====
  function bindEdit() {
    document.querySelectorAll('.btn-edit-promo').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.dataset.id;
        fetch('/api/khuyen-mai/' + id, {
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res.success) return;
            var km = res.data;
            editingId = km.MaKhuyenMai;
            modalTitle.textContent = 'Sua khuyen mai';
            document.getElementById('ten-km').value = km.TenChuongTrinh || '';
            document.getElementById('ma-code').value = km.MaCode || '';
            document.getElementById('phan-tram-giam').value = km.PhanTramGiam || '';
            document.getElementById('ngay-bd').value = toInputDate(km.NgayBatDau);
            document.getElementById('ngay-kt').value = toInputDate(km.NgayKetThuc);
            document.getElementById('trang-thai-km').value = km.TrangThai || 'Chưa bắt đầu';
            if (modal) modal.classList.add('active');
          });
      });
    });
  }

  // ===== Save (Add / Edit) =====
  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var tenChuongTrinh = document.getElementById('ten-km').value.trim();
      var maCode = document.getElementById('ma-code').value.trim();
      var phanTramGiam = document.getElementById('phan-tram-giam').value;
      var ngayBatDau = document.getElementById('ngay-bd').value;
      var ngayKetThuc = document.getElementById('ngay-kt').value;
      var trangThai = document.getElementById('trang-thai-km').value;

      if (!tenChuongTrinh || !maCode || !phanTramGiam || !ngayBatDau || !ngayKetThuc) {
        showToast('Vui long dien day du thong tin!', 'error');
        return;
      }

      var body = {
        TenChuongTrinh: tenChuongTrinh,
        MaCode: maCode.toUpperCase(),
        PhanTramGiam: Number(phanTramGiam),
        NgayBatDau: ngayBatDau,
        NgayKetThuc: ngayKetThuc,
        TrangThai: trangThai
      };

      var url = '/api/khuyen-mai';
      var method = 'POST';

      if (editingId) {
        url = '/api/khuyen-mai/' + editingId;
        method = 'PUT';
      }

      fetch(url, {
        method: method,
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            showToast(editingId ? 'Cap nhat khuyen mai thanh cong!' : 'Them khuyen mai moi thanh cong!', 'success');
            closeModal();
            loadPromotions();
          } else {
            showToast(res.message || 'Co loi xay ra', 'error');
          }
        });
    });
  }

  // ===== Modal Open/Close =====
  function resetForm() {
    editingId = null;
    modalTitle.textContent = 'Them khuyen mai moi';
    if (form) form.reset();
  }

  function closeModal() {
    if (modal) modal.classList.remove('active');
    resetForm();
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      resetForm();
      if (modal) modal.classList.add('active');
    });
  }

  document.querySelectorAll('.modal-close').forEach(function (btn) {
    btn.addEventListener('click', closeModal);
  });

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }
});
