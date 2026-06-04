// Phong (Rooms) - HAN Hotel Admin
// Full CRUD qua Backend API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  // ========== DOM REFERENCES ==========
  var tbody = document.querySelector('table tbody');
  var modal = document.getElementById('room-modal');
  var modalTitle = document.getElementById('modal-title');
  var form = document.getElementById('room-form');

  var inputSoPhong = document.getElementById('so-phong');
  var selectLoaiPhong = document.getElementById('loai-phong');
  var inputTang = document.getElementById('tang');
  var selectTrangThai = document.getElementById('trang-thai');
  var textareaGhiChu = document.getElementById('ghi-chu');

  var btnOpenAdd = document.getElementById('open-add-room');
  var btnSave = document.getElementById('btn-save-room');
  var btnCancel = document.getElementById('btn-cancel-room');
  var btnCloseX = modal ? modal.querySelector('.modal-close') : null;

  var filterLoaiPhong = document.getElementById('filter-loai-phong');
  var filterTang = document.getElementById('filter-tang');
  var filterTrangThai = document.getElementById('filter-trang-thai');
  var searchInput = document.getElementById('room-search-input');

  var editingId = null; // MaPhong being edited, null = adding new
  var roomTypesCache = []; // Cache room types for display

  // ========== TOAST HELPER ==========
  function showToastMsg(message, type) {
    if (typeof showToast === 'function') {
      showToast(message, type);
    } else {
      alert(message);
    }
  }

  // ========== LOAD ROOM TYPES (for selects) ==========
  function loadRoomTypes() {
    fetch('/api/loai-phong', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) return;
        roomTypesCache = res.data || [];

        // Populate modal select
        var html = '<option value="">Chọn loại phòng</option>';
        roomTypesCache.forEach(function (lt) {
          html += '<option value="' + lt.MaLoaiPhong + '">' + lt.TenLoaiPhong + '</option>';
        });
        if (selectLoaiPhong) selectLoaiPhong.innerHTML = html;

        // Populate filter select
        if (filterLoaiPhong) {
          var filterHtml = '<option value="">Tất cả loại phòng</option>';
          roomTypesCache.forEach(function (lt) {
            filterHtml += '<option value="' + lt.MaLoaiPhong + '">' + lt.TenLoaiPhong + '</option>';
          });
          filterLoaiPhong.innerHTML = filterHtml;
        }
      })
      .catch(function () { /* silent */ });
  }

  // Helper: get room type name by MaLoaiPhong
  function getRoomTypeName(maLoaiPhong) {
    var found = roomTypesCache.find(function (lt) { return lt.MaLoaiPhong === maLoaiPhong; });
    return found ? found.TenLoaiPhong : '';
  }

  // ========== BADGE CLASS ==========
  function getBadgeClass(status) {
    if (status === 'Trống') return 'badge-green';
    if (status === 'Đang sử dụng') return 'badge-blue';
    if (status === 'Đã đặt') return 'badge-yellow';
    if (status === 'Đang bảo trì') return 'badge-red';
    return 'badge-gray';
  }

  // ========== LOAD ROOMS ==========
  function loadRooms() {
    // Build query params from filters
    var params = [];
    if (filterLoaiPhong && filterLoaiPhong.value) params.push('MaLoaiPhong=' + encodeURIComponent(filterLoaiPhong.value));
    if (filterTang && filterTang.value) params.push('Tang=' + encodeURIComponent(filterTang.value));
    if (filterTrangThai && filterTrangThai.value) params.push('TrangThai=' + encodeURIComponent(filterTrangThai.value));
    if (searchInput && searchInput.value.trim()) params.push('keyword=' + encodeURIComponent(searchInput.value.trim()));

    var url = '/api/phong';
    if (params.length > 0) url += '?' + params.join('&');

    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;">Đang tải...</td></tr>';

    fetch(url, { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        var rooms = res.data || [];
        if (rooms.length === 0) {
          tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;">Không có phòng nào.</td></tr>';
          return;
        }
        tbody.innerHTML = rooms.map(function (r, idx) {
          return '<tr>' +
            '<td>' + (idx + 1) + '</td>' +
            '<td><strong>' + (r.SoPhong || '') + '</strong></td>' +
            '<td>' + (r.TenLoaiPhong || getRoomTypeName(r.MaLoaiPhong) || '') + '</td>' +
            '<td>' + (r.Tang || '') + '</td>' +
            '<td><span class="badge ' + getBadgeClass(r.TrangThai) + '">' + (r.TrangThai || '') + '</span></td>' +
            '<td>' + (r.GhiChu || '-') + '</td>' +
            '<td class="action-buttons">' +
              '<button class="btn btn-edit btn-edit-room" data-id="' + r.MaPhong + '">Sửa</button>' +
              '<button class="btn btn-delete btn-delete-room" data-id="' + r.MaPhong + '">Xóa</button>' +
            '</td></tr>';
        }).join('');
        bindButtons();
      })
      .catch(function () {
        if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:red;">Lỗi tải dữ liệu phòng.</td></tr>';
      });
  }

  // ========== BIND ACTION BUTTONS ==========
  function bindButtons() {
    document.querySelectorAll('.btn-edit-room').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = parseInt(this.dataset.id);
        openModal(id);
      });
    });
    document.querySelectorAll('.btn-delete-room').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Bạn có chắc chắn muốn xóa phòng này?')) return;
        var id = this.dataset.id;
        fetch('/api/phong/' + id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.success) {
              showToastMsg('Xóa phòng thành công!', 'success');
              loadRooms();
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
      // Edit mode: fetch room detail
      modalTitle.textContent = 'Sửa thông tin phòng';
      fetch('/api/phong/' + id, { headers: { 'Authorization': 'Bearer ' + token } })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.success || !res.data) {
            showToastMsg('Không tìm thấy phòng.', 'error');
            return;
          }
          // Backend GET /:id returns { data: { room: {...}, reviews: [...] } }
          var room = res.data.room || res.data;
          editingId = room.MaPhong;
          inputSoPhong.value = room.SoPhong || '';
          selectLoaiPhong.value = room.MaLoaiPhong || '';
          inputTang.value = room.Tang || '';
          selectTrangThai.value = room.TrangThai || '';
          textareaGhiChu.value = room.GhiChu || '';
        })
        .catch(function () { showToastMsg('Lỗi tải thông tin phòng.', 'error'); });
    } else {
      // Add mode
      modalTitle.textContent = 'Thêm phòng mới';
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
    var soPhong = inputSoPhong ? inputSoPhong.value.trim() : '';
    var maLoaiPhong = selectLoaiPhong ? parseInt(selectLoaiPhong.value) : 0;
    var tang = inputTang ? parseInt(inputTang.value) : 0;
    var trangThai = selectTrangThai ? selectTrangThai.value : '';
    var ghiChu = textareaGhiChu ? textareaGhiChu.value.trim() : '';

    if (!soPhong) { showToastMsg('Vui lòng nhập số phòng.', 'error'); inputSoPhong.focus(); return; }
    if (!maLoaiPhong) { showToastMsg('Vui lòng chọn loại phòng.', 'error'); selectLoaiPhong.focus(); return; }
    if (!tang || tang < 1) { showToastMsg('Vui lòng nhập tầng hợp lệ.', 'error'); inputTang.focus(); return; }
    if (!trangThai) { showToastMsg('Vui lòng chọn trạng thái.', 'error'); selectTrangThai.focus(); return; }

    var body = {
      SoPhong: soPhong,
      MaLoaiPhong: maLoaiPhong,
      Tang: tang,
      TrangThai: trangThai,
      GhiChu: ghiChu
    };

    var url, method;
    if (editingId) {
      url = '/api/phong/' + editingId;
      method = 'PUT';
    } else {
      url = '/api/phong';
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
          showToastMsg(editingId ? 'Cập nhật phòng thành công!' : 'Thêm phòng thành công!', 'success');
          closeModal();
          loadRooms();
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

  // Filter selects -> reload
  if (filterLoaiPhong) filterLoaiPhong.addEventListener('change', loadRooms);
  if (filterTang) filterTang.addEventListener('change', loadRooms);
  if (filterTrangThai) filterTrangThai.addEventListener('change', loadRooms);

  // Search with debounce
  var searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadRooms, 400);
    });
  }

  // ========== INIT ==========
  loadRoomTypes();
  loadRooms();
});