// Loai Phong (Room Types) - HAN Hotel Admin
// Full CRUD qua Backend API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  // ========== DOM REFERENCES ==========
  var grid = document.querySelector('.room-type-grid');
  var modal = document.getElementById('room-type-modal');
  var modalTitle = document.getElementById('modal-title-room-type');
  var form = document.getElementById('room-type-form');

  var inputTenLoaiPhong = document.getElementById('ten-loai-phong');
  var inputDonGia = document.getElementById('don-gia');
  var inputSoNguoiToiDa = document.getElementById('so-nguoi-toi-da');
  var textareaMoTa = document.getElementById('mo-ta-loai-phong');

  var btnOpenAdd = document.getElementById('open-add-room-type');
  var btnSave = document.getElementById('btn-save-room-type');
  var btnCancel = document.getElementById('btn-cancel-room-type');
  var btnCloseX = modal ? modal.querySelector('.modal-close') : null;
  var searchInput = document.getElementById('room-type-search-input');

  var editingId = null; // MaLoaiPhong being edited, null = adding new

  // ========== TOAST HELPER ==========
  function showToastMsg(message, type) {
    if (typeof showToast === 'function') {
      showToast(message, type);
    } else {
      alert(message);
    }
  }

  // ========== FORMAT CURRENCY ==========
  function formatCurrency(number) {
    return Number(number).toLocaleString('vi-VN') + 'đ / đêm';
  }

  // ========== LOAD ROOM TYPES ==========
  function loadRoomTypes() {
    var keyword = searchInput ? searchInput.value.trim() : '';
    var url = '/api/loai-phong';
    if (keyword) url += '?keyword=' + encodeURIComponent(keyword);

    if (grid) grid.innerHTML = '<p style="text-align:center;padding:40px;grid-column:1/-1;">Đang tải...</p>';

    fetch(url, { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !grid) return;
        var data = res.data || [];
        if (data.length === 0) {
          grid.innerHTML = '<p style="text-align:center;padding:40px;grid-column:1/-1;">Không có loại phòng nào.</p>';
          return;
        }
        grid.innerHTML = data.map(function (lt) {
          return '<div class="room-type-card" data-id="' + lt.MaLoaiPhong + '">' +
            '<div class="card-header">' +
              '<h3>' + (lt.TenLoaiPhong || '') + '</h3>' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="price">' + formatCurrency(lt.DonGia) + '</div>' +
              '<div class="max-guests">👥 Tối đa ' + (lt.SoNguoiToiDa || 0) + ' người</div>' +
              '<div class="description">' + (lt.MoTa || '') + '</div>' +
              '<div class="card-actions">' +
                '<button class="btn btn-edit btn-edit-room-type" data-id="' + lt.MaLoaiPhong + '">Sửa</button>' +
                '<button class="btn btn-delete btn-delete-room-type" data-id="' + lt.MaLoaiPhong + '">Xóa</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
        bindButtons();
      })
      .catch(function () {
        if (grid) grid.innerHTML = '<p style="text-align:center;color:red;padding:40px;grid-column:1/-1;">Lỗi tải dữ liệu.</p>';
      });
  }

  // ========== BIND ACTION BUTTONS ==========
  function bindButtons() {
    document.querySelectorAll('.btn-edit-room-type').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(this.dataset.id);
        openModal(id);
      });
    });
    document.querySelectorAll('.btn-delete-room-type').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Bạn có chắc chắn muốn xóa loại phòng này?')) return;
        var id = this.dataset.id;
        fetch('/api/loai-phong/' + id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.success) {
              showToastMsg('Xóa loại phòng thành công!', 'success');
              loadRoomTypes();
            } else {
              showToastMsg((res && res.message) || 'Xóa thất bại.', 'error');
            }
          })
          .catch(function () { showToastMsg('Lỗi kết nối server.', 'error'); });
      });
    });
  }

  // ========== OPEN MODAL (add or edit) ==========
  function openModal(id) {
    if (!modal) return;

    // Reset form
    if (form) form.reset();
    editingId = null;

    if (id) {
      // Edit mode: fetch room type detail
      modalTitle.textContent = 'Sửa thông tin loại phòng';
      fetch('/api/loai-phong/' + id, { headers: { 'Authorization': 'Bearer ' + token } })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.success || !res.data) {
            showToastMsg('Không tìm thấy loại phòng.', 'error');
            return;
          }
          var lt = res.data;
          editingId = lt.MaLoaiPhong;
          inputTenLoaiPhong.value = lt.TenLoaiPhong || '';
          inputDonGia.value = lt.DonGia || '';
          inputSoNguoiToiDa.value = lt.SoNguoiToiDa || '';
          textareaMoTa.value = lt.MoTa || '';
        })
        .catch(function () { showToastMsg('Lỗi tải thông tin loại phòng.', 'error'); });
    } else {
      // Add mode
      modalTitle.textContent = 'Thêm loại phòng mới';
    }

    modal.classList.add('show', 'active');
  }

  function closeModal() {
    if (modal) modal.classList.remove('show', 'active');
    editingId = null;
  }

  // ========== FORM SUBMIT ==========
  function handleSave() {
    if (!form) return;

    // Validate
    var tenLoaiPhong = inputTenLoaiPhong ? inputTenLoaiPhong.value.trim() : '';
    var donGia = inputDonGia ? parseFloat(inputDonGia.value) : 0;
    var soNguoiToiDa = inputSoNguoiToiDa ? parseInt(inputSoNguoiToiDa.value) : 0;
    var moTa = textareaMoTa ? textareaMoTa.value.trim() : '';

    if (!tenLoaiPhong) { showToastMsg('Vui lòng nhập tên loại phòng.', 'error'); inputTenLoaiPhong.focus(); return; }
    if (!donGia || donGia <= 0) { showToastMsg('Vui lòng nhập đơn giá hợp lệ.', 'error'); inputDonGia.focus(); return; }
    if (!soNguoiToiDa || soNguoiToiDa < 1) { showToastMsg('Vui lòng nhập số người tối đa.', 'error'); inputSoNguoiToiDa.focus(); return; }

    var body = {
      TenLoaiPhong: tenLoaiPhong,
      DonGia: donGia,
      SoNguoiToiDa: soNguoiToiDa,
      MoTa: moTa
    };

    var url, method;
    if (editingId) {
      url = '/api/loai-phong/' + editingId;
      method = 'PUT';
    } else {
      url = '/api/loai-phong';
      method = 'POST';
    }

    fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.success) {
          showToastMsg(editingId ? 'Cập nhật loại phòng thành công!' : 'Thêm loại phòng thành công!', 'success');
          closeModal();
          loadRoomTypes();
        } else {
          showToastMsg((res && res.message) || 'Thao tác thất bại.', 'error');
        }
      })
      .catch(function () { showToastMsg('Lỗi kết nối server.', 'error'); });
  }

  // ========== EVENT LISTENERS ==========

  // Open add modal
  if (btnOpenAdd) btnOpenAdd.addEventListener('click', function () { openModal(null); });

  // Save button
  if (btnSave) btnSave.addEventListener('click', function (e) { e.preventDefault(); handleSave(); });

  // Cancel / Close buttons
  if (btnCancel) btnCancel.addEventListener('click', closeModal);
  if (btnCloseX) btnCloseX.addEventListener('click', closeModal);

  // Click overlay to close
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // Search with debounce
  var searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadRoomTypes, 400);
    });
  }

  // ========== INIT ==========
  loadRoomTypes();
});
