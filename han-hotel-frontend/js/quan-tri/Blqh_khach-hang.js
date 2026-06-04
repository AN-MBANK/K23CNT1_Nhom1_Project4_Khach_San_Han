// Khach Hang (Customers) - HAN Hotel Admin
// Full CRUD: list, add, edit, delete, search

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('#customer-table tbody');
  var searchInput = document.getElementById('customer-search');
  var countEl = document.getElementById('customer-count');
  var modal = document.getElementById('customer-modal');
  var modalTitle = document.getElementById('modal-title-customer');
  var form = document.getElementById('customer-form');
  var openAddBtn = document.getElementById('open-add-customer');
  var saveBtn = document.getElementById('btn-save-customer');

  var editingId = null; // null = adding new, string = editing existing

  // ========== LOAD KHÁCH HÀNG ==========
  function loadCustomers(keyword) {
    var url = '/api/khach-hang';
    if (keyword) url += '?keyword=' + encodeURIComponent(keyword);
    fetch(url, { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        var data = res.data || [];
        if (data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="8">Không có khách hàng nào.</td></tr>';
          if (countEl) countEl.innerHTML = 'Tổng số: <strong>0</strong> khách hàng';
          return;
        }
        if (countEl) countEl.innerHTML = 'Tổng số: <strong>' + data.length + '</strong> khách hàng';
        tbody.innerHTML = data.map(function (kh, idx) {
          return '<tr>' +
            '<td>' + (idx + 1) + '</td>' +
            '<td><strong>' + kh.MaKhachHang + '</strong></td>' +
            '<td>' + (kh.HoTen || '') + '</td>' +
            '<td>' + (kh.SoDienThoai || '') + '</td>' +
            '<td>' + (kh.Email || '') + '</td>' +
            '<td>' + (kh.CMND_CCCD || '') + '</td>' +
            '<td>' + (kh.QuocTich || '') + '</td>' +
            '<td class="action-buttons">' +
              '<button class="btn btn-sm btn-edit btn-edit-customer" data-id="' + kh.MaKhachHang + '">Sửa</button>' +
              '<button class="btn btn-sm btn-delete btn-delete-customer" data-id="' + kh.MaKhachHang + '">Xóa</button>' +
            '</td>' +
          '</tr>';
        }).join('');
        bindDelete();
        bindEdit();
      });
  }

  loadCustomers();

  // ========== SEARCH ==========
  if (searchInput) {
    var timeout;
    searchInput.addEventListener('input', function () {
      clearTimeout(timeout);
      timeout = setTimeout(function () { loadCustomers(searchInput.value.trim()); }, 300);
    });
  }

  // ========== MODAL OPEN / CLOSE ==========
  function openModal(title) {
    editingId = null;
    modalTitle.textContent = title;
    form.reset();
    document.getElementById('kh-quoctich').value = 'Việt Nam';
    modal.classList.add('active');
  }

  function closeModal() {
    modal.classList.remove('active');
    editingId = null;
  }

  if (openAddBtn) openAddBtn.addEventListener('click', function () { openModal('Thêm khách hàng mới'); });

  // Close buttons
  modal.querySelectorAll('.modal-close').forEach(function (btn) {
    btn.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // ========== EDIT ==========
  function bindEdit() {
    document.querySelectorAll('.btn-edit-customer').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.dataset.id;
        fetch('/api/khach-hang/' + id, { headers: { 'Authorization': 'Bearer ' + token } })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res.success) { showToast(res.message || 'Không tải được thông tin khách hàng', 'error'); return; }
            var kh = res.data;
            editingId = id;
            modalTitle.textContent = 'Sửa thông tin khách hàng';
            document.getElementById('kh-hoten').value = kh.HoTen || '';
            document.getElementById('kh-cmnd').value = kh.CMND_CCCD || '';
            document.getElementById('kh-sdt').value = kh.SoDienThoai || '';
            document.getElementById('kh-email').value = kh.Email || '';
            document.getElementById('kh-quoctich').value = kh.QuocTich || 'Việt Nam';
            document.getElementById('kh-diachi').value = kh.DiaChi || '';
            modal.classList.add('active');
          });
      });
    });
  }

  // ========== SAVE (POST or PUT) ==========
  if (saveBtn) saveBtn.addEventListener('click', function () {
    var hoTen = document.getElementById('kh-hoten').value.trim();
    if (!hoTen) { showToast('Vui lòng nhập họ tên khách hàng', 'error'); return; }

    var body = {
      HoTen: hoTen,
      CMND_CCCD: document.getElementById('kh-cmnd').value.trim(),
      SoDienThoai: document.getElementById('kh-sdt').value.trim(),
      Email: document.getElementById('kh-email').value.trim(),
      QuocTich: document.getElementById('kh-quoctich').value.trim() || 'Việt Nam',
      DiaChi: document.getElementById('kh-diachi').value.trim()
    };

    var url, method;
    if (editingId) {
      url = '/api/khach-hang/' + editingId;
      method = 'PUT';
    } else {
      url = '/api/khach-hang';
      method = 'POST';
    }

    fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(body)
    })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (res.success) {
        showToast(editingId ? 'Cập nhật khách hàng thành công' : 'Thêm khách hàng thành công', 'success');
        closeModal();
        loadCustomers(searchInput ? searchInput.value.trim() : '');
      } else {
        showToast(res.message || 'Thao tác thất bại', 'error');
      }
    })
    .catch(function () { showToast('Lỗi kết nối server', 'error'); });
  });

  // ========== DELETE ==========
  function bindDelete() {
    document.querySelectorAll('.btn-delete-customer').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Xóa khách hàng này?')) return;
        fetch('/api/khach-hang/' + this.dataset.id, {
          method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token }
        })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            showToast('Xóa khách hàng thành công', 'success');
            loadCustomers(searchInput ? searchInput.value.trim() : '');
          } else {
            showToast(res.message || 'Xóa thất bại', 'error');
          }
        });
      });
    });
  }
});
