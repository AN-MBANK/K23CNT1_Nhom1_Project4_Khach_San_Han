// Nhan Vien (Staff) - HAN Hotel Admin
// Full CRUD: list, add, edit, delete, search

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('table tbody');
  var searchInput = document.getElementById('staff-search-input');
  var countEl = document.getElementById('staff-count');
  var modal = document.getElementById('staff-modal');
  var modalTitle = document.getElementById('modal-title-staff');
  var form = document.getElementById('staff-form');
  var openAddBtn = document.getElementById('open-add-staff');
  var saveBtn = document.getElementById('btn-save-staff');

  var editingId = null; // null = adding new, string = editing existing

  // ========== LOAD NHÂN VIÊN ==========
  function loadStaff(keyword) {
    var url = '/api/nhan-vien';
    if (keyword) url += '?keyword=' + encodeURIComponent(keyword);
    fetch(url, { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        var data = res.data || [];
        if (data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="8">Không có nhân viên nào.</td></tr>';
          if (countEl) countEl.innerHTML = 'Tổng số: <strong>0</strong> nhân viên';
          return;
        }
        if (countEl) countEl.innerHTML = 'Tổng số: <strong>' + data.length + '</strong> nhân viên';
        tbody.innerHTML = data.map(function (nv, idx) {
          return '<tr>' +
            '<td>' + (idx + 1) + '</td>' +
            '<td><strong>' + nv.MaNhanVien + '</strong></td>' +
            '<td>' + (nv.HoTen || '') + '</td>' +
            '<td>' + (nv.GioiTinh || '') + '</td>' +
            '<td><span class="badge badge-blue">' + (nv.ChucVu || '') + '</span></td>' +
            '<td>' + (nv.SoDienThoai || '') + '</td>' +
            '<td>' + Number(nv.Luong || 0).toLocaleString('vi-VN') + 'đ</td>' +
            '<td class="action-buttons">' +
              '<button class="btn btn-sm btn-edit btn-edit-staff" data-id="' + nv.MaNhanVien + '">Sửa</button>' +
              '<button class="btn btn-sm btn-delete btn-delete-staff" data-id="' + nv.MaNhanVien + '">Xóa</button>' +
            '</td>' +
          '</tr>';
        }).join('');
        bindDelete();
        bindEdit();
      });
  }

  loadStaff();

  // ========== SEARCH ==========
  if (searchInput) {
    var timeout;
    searchInput.addEventListener('input', function () {
      clearTimeout(timeout);
      timeout = setTimeout(function () { loadStaff(searchInput.value.trim()); }, 300);
    });
  }

  // ========== MODAL OPEN / CLOSE ==========
  function openModal(title) {
    editingId = null;
    modalTitle.textContent = title;
    form.reset();
    modal.classList.add('active');
  }

  function closeModal() {
    modal.classList.remove('active');
    editingId = null;
  }

  if (openAddBtn) openAddBtn.addEventListener('click', function () { openModal('Thêm nhân viên mới'); });

  // Close buttons
  modal.querySelectorAll('.modal-close').forEach(function (btn) {
    btn.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // ========== EDIT ==========
  function bindEdit() {
    document.querySelectorAll('.btn-edit-staff').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.dataset.id;
        fetch('/api/nhan-vien/' + id, { headers: { 'Authorization': 'Bearer ' + token } })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res.success) { showToast(res.message || 'Không tải được thông tin nhân viên', 'error'); return; }
            var nv = res.data;
            editingId = id;
            modalTitle.textContent = 'Sửa thông tin nhân viên';
            document.getElementById('nv-hoten').value = nv.HoTen || '';
            document.getElementById('nv-ngaysinh').value = nv.NgaySinh ? nv.NgaySinh.split('T')[0] : '';
            document.getElementById('nv-gioitinh').value = nv.GioiTinh || 'Nam';
            document.getElementById('nv-chucvu').value = nv.ChucVu || '';
            document.getElementById('nv-sdt').value = nv.SoDienThoai || '';
            document.getElementById('nv-email').value = nv.Email || '';
            document.getElementById('nv-diachi').value = nv.DiaChi || '';
            document.getElementById('nv-luong').value = nv.Luong || '';
            modal.classList.add('active');
          });
      });
    });
  }

  // ========== SAVE (POST or PUT) ==========
  if (saveBtn) saveBtn.addEventListener('click', function () {
    var hoTen = document.getElementById('nv-hoten').value.trim();
    if (!hoTen) { showToast('Vui lòng nhập họ tên nhân viên', 'error'); return; }

    var body = {
      HoTen: hoTen,
      NgaySinh: document.getElementById('nv-ngaysinh').value || null,
      GioiTinh: document.getElementById('nv-gioitinh').value,
      SoDienThoai: document.getElementById('nv-sdt').value.trim(),
      Email: document.getElementById('nv-email').value.trim(),
      DiaChi: document.getElementById('nv-diachi').value.trim(),
      ChucVu: document.getElementById('nv-chucvu').value,
      Luong: document.getElementById('nv-luong').value ? Number(document.getElementById('nv-luong').value) : 0
    };

    var url, method;
    if (editingId) {
      url = '/api/nhan-vien/' + editingId;
      method = 'PUT';
    } else {
      url = '/api/nhan-vien';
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
        showToast(editingId ? 'Cập nhật nhân viên thành công' : 'Thêm nhân viên thành công', 'success');
        closeModal();
        loadStaff(searchInput ? searchInput.value.trim() : '');
      } else {
        showToast(res.message || 'Thao tác thất bại', 'error');
      }
    })
    .catch(function () { showToast('Lỗi kết nối server', 'error'); });
  });

  // ========== DELETE ==========
  function bindDelete() {
    document.querySelectorAll('.btn-delete-staff').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Xóa nhân viên này?')) return;
        fetch('/api/nhan-vien/' + this.dataset.id, {
          method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token }
        })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            showToast('Xóa nhân viên thành công', 'success');
            loadStaff(searchInput ? searchInput.value.trim() : '');
          } else {
            showToast(res.message || 'Xóa thất bại', 'error');
          }
        });
      });
    });
  }
});
