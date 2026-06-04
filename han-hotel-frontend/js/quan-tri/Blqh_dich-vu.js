// Dich Vu (Services) - HAN Hotel Admin
// Load + CRUD dich vu tu API

document.addEventListener('DOMContentLoaded', function () {
  var token = localStorage.getItem('hanhotel_token');
  if (!token) { window.location.href = 'Blqh_dang-nhap.html'; return; }

  var tbody = document.querySelector('table tbody');
  var editingId = null;

  // ===== Modal elements =====
  var modal = document.getElementById('service-modal');
  var openBtn = document.getElementById('open-add-service');
  var saveBtn = document.getElementById('btn-save-service');
  var form = document.getElementById('service-form');
  var modalTitle = document.getElementById('modal-title-service');

  // ===== Load Services =====
  function loadServices() {
    fetch('/api/dich-vu', { headers: { 'Authorization': 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success || !tbody) return;
        if (res.data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="6">Khong co dich vu nao.</td></tr>';
          return;
        }
        tbody.innerHTML = res.data.map(function (dv, i) {
          return '<tr>' +
            '<td>' + (i + 1) + '</td>' +
            '<td>' + (dv.TenDichVu || '') + '</td>' +
            '<td>' + Number(dv.DonGia).toLocaleString('vi-VN') + 'đ</td>' +
            '<td>' + (dv.DonViTinh || '') + '</td>' +
            '<td>' + (dv.MoTa || '') + '</td>' +
            '<td class="action-buttons">' +
              '<button class="btn btn-edit btn-edit-service" data-id="' + dv.MaDichVu + '">Sửa</button>' +
              '<button class="btn btn-delete btn-delete-service" data-id="' + dv.MaDichVu + '">Xóa</button>' +
            '</td>' +
          '</tr>';
        }).join('');
        bindDelete();
        bindEdit();
      })
      .catch(function () {
        if (tbody) tbody.innerHTML = '<tr><td colspan="6">Loi tai du lieu.</td></tr>';
      });
  }

  loadServices();

  // ===== Delete =====
  function bindDelete() {
    document.querySelectorAll('.btn-delete-service').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Xoa dich vu nay?')) return;
        var id = this.dataset.id;
        fetch('/api/dich-vu/' + id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res.success) {
              showToast('Xoa dich vu thanh cong!', 'success');
              loadServices();
            } else {
              showToast(res.message || 'Xoa that bai', 'error');
            }
          });
      });
    });
  }

  // ===== Edit =====
  function bindEdit() {
    document.querySelectorAll('.btn-edit-service').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.dataset.id;
        fetch('/api/dich-vu/' + id, {
          headers: { 'Authorization': 'Bearer ' + token }
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res.success) return;
            var dv = res.data;
            editingId = dv.MaDichVu;
            modalTitle.textContent = 'Sua dich vu';
            document.getElementById('ten-dich-vu').value = dv.TenDichVu || '';
            document.getElementById('don-gia-dv').value = dv.DonGia || '';
            document.getElementById('don-vi-tinh').value = dv.DonViTinh || '';
            document.getElementById('mo-ta-dv').value = dv.MoTa || '';
            if (modal) modal.classList.add('active');
          });
      });
    });
  }

  // ===== Save (Add / Edit) =====
  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var tenDichVu = document.getElementById('ten-dich-vu').value.trim();
      var donGia = document.getElementById('don-gia-dv').value;
      var donViTinh = document.getElementById('don-vi-tinh').value;
      var moTa = document.getElementById('mo-ta-dv').value.trim();

      if (!tenDichVu || !donGia || !donViTinh) {
        showToast('Vui long dien day du thong tin!', 'error');
        return;
      }

      var body = {
        TenDichVu: tenDichVu,
        DonGia: Number(donGia),
        DonViTinh: donViTinh,
        MoTa: moTa
      };

      var url = '/api/dich-vu';
      var method = 'POST';

      if (editingId) {
        url = '/api/dich-vu/' + editingId;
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
            showToast(editingId ? 'Cap nhat dich vu thanh cong!' : 'Them dich vu moi thanh cong!', 'success');
            closeModal();
            loadServices();
          } else {
            showToast(res.message || 'Co loi xay ra', 'error');
          }
        });
    });
  }

  // ===== Modal Open/Close =====
  function resetForm() {
    editingId = null;
    modalTitle.textContent = 'Them dich vu moi';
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
