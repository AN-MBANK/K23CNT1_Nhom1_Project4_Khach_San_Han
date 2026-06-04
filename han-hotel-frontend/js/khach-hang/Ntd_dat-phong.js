// Đặt phòng - HAN Hotel Customer
// Load phòng thật + Submit đặt phòng qua API

document.addEventListener('DOMContentLoaded', function () {
  var roomTypes = [];
  var allRooms = [];
  var selectedPromo = null;

  // ========== LOAD DANH SACH PHONG + LOAI PHONG TỪ API ==========
  Promise.all([fetch('/api/loai-phong'), fetch('/api/phong?TrangThai=Trống')])
    .then(function (responses) { return Promise.all(responses.map(function (r) { return r.json(); })); })
    .then(function (results) {
      if (results[0].success) roomTypes = results[0].data;
      if (results[1].success) allRooms = results[1].data;
      populateRoomSelect();
    })
    .catch(function () { console.log('Không thể tải danh sách phòng từ server.'); });

  function populateRoomSelect() {
    var phongSelect = document.getElementById('phongSelect');
    if (!phongSelect || allRooms.length === 0) return;

    // Nhóm phòng theo loại
    var grouped = {};
    roomTypes.forEach(function (lp) { grouped[lp.TenLoaiPhong] = lp; });

    var urlParams = new URLSearchParams(window.location.search);
    var phongParam = urlParams.get('phong');

    phongSelect.innerHTML = '<option value="">-- Chọn phòng --</option>';
    roomTypes.forEach(function (lp) {
      var roomsOfType = allRooms.filter(function (r) { return r.MaLoaiPhong === lp.MaLoaiPhong; });
      if (roomsOfType.length === 0) return;
      var optgroup = document.createElement('optgroup');
      optgroup.label = lp.TenLoaiPhong + ' - ' + Number(lp.DonGia).toLocaleString('vi-VN') + 'đ/đêm';
      roomsOfType.forEach(function (r) {
        var opt = document.createElement('option');
        opt.value = r.MaPhong;
        opt.textContent = 'Phòng ' + r.SoPhong + ' - Tầng ' + r.Tang;
        if (phongParam && r.MaPhong == phongParam) opt.selected = true;
        optgroup.appendChild(opt);
      });
      phongSelect.appendChild(optgroup);
    });

    updateSummary();
  }

  // ========== STEP NAVIGATION ==========
  var steps = document.querySelectorAll('.booking-step');
  var stepSections = document.querySelectorAll('.booking-form-section');
  var nextBtn = document.getElementById('nextStep');
  var prevBtn = document.getElementById('prevStep');
  var submitBtn = document.getElementById('submitBooking');
  var currentStep = 1;

  function showStep(step) {
    steps.forEach(function (s, i) {
      s.classList.toggle('booking-step--active', i + 1 === step);
    });
    stepSections.forEach(function (s, i) {
      s.style.display = i + 1 === step ? '' : 'none';
    });
    currentStep = step;
    if (prevBtn) prevBtn.style.display = step === 1 ? 'none' : '';
    if (nextBtn) nextBtn.style.display = step === 3 ? 'none' : '';
    if (submitBtn) submitBtn.style.display = step === 3 ? '' : 'none';
    if (step === 3) fillConfirmInfo();
  }

  if (nextBtn) nextBtn.addEventListener('click', function () {
    if (!validateStep(currentStep)) return;
    showStep(currentStep + 1);
  });
  if (prevBtn) prevBtn.addEventListener('click', function () { showStep(currentStep - 1); });

  function validateStep(step) {
    if (step === 1) {
      var hoTen = document.getElementById('hoTen');
      var email = document.getElementById('email');
      var sdt = document.getElementById('soDienThoai');
      if (!hoTen || !hoTen.value.trim()) { alert('Vui lòng nhập họ tên!'); return false; }
      if (!email || !email.value.trim()) { alert('Vui lòng nhập email!'); return false; }
      if (!sdt || !sdt.value.trim()) { alert('Vui lòng nhập số điện thoại!'); return false; }
    }
    if (step === 2) {
      var phong = document.getElementById('phongSelect');
      var checkin = document.getElementById('checkinDate');
      var checkout = document.getElementById('checkoutDate');
      if (!phong || !phong.value) { alert('Vui lòng chọn phòng!'); return false; }
      if (!checkin || !checkin.value) { alert('Vui lòng chọn ngày nhận phòng!'); return false; }
      if (!checkout || !checkout.value) { alert('Vui lòng chọn ngày trả phòng!'); return false; }
      if (new Date(checkout.value) <= new Date(checkin.value)) { alert('Ngày trả phải sau ngày nhận!'); return false; }
    }
    return true;
  }

  function fillConfirmInfo() {
    var phong = document.getElementById('phongSelect');
    var room = allRooms.find(function (r) { return r.MaPhong == phong.value; });
    var setVal = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val || '—'; };
    setVal('confirmName', document.getElementById('hoTen').value);
    setVal('confirmEmail', document.getElementById('email').value);
    setVal('confirmPhone', document.getElementById('soDienThoai').value);
    setVal('confirmRoom', room ? 'Phòng ' + room.SoPhong + ' (' + room.TenLoaiPhong + ')' : '—');
    setVal('confirmCheckin', document.getElementById('checkinDate').value);
    setVal('confirmCheckout', document.getElementById('checkoutDate').value);
    setVal('confirmGuests', document.getElementById('guestCount').value + ' người');
  }

  // ========== PRICE CALCULATION ==========
  function updateSummary() {
    var phong = document.getElementById('phongSelect');
    var checkin = document.getElementById('checkinDate');
    var checkout = document.getElementById('checkoutDate');
    var promoInput = document.getElementById('maKhuyenMai');

    if (!phong || !phong.value) return;
    var room = allRooms.find(function (r) { return r.MaPhong == phong.value; });
    if (!room) return;

    var price = Number(room.DonGia);
    var nights = 1;
    if (checkin && checkout && checkin.value && checkout.value) {
      var diff = Math.ceil((new Date(checkout.value) - new Date(checkin.value)) / (1000 * 60 * 60 * 24));
      if (diff > 0) nights = diff;
    }

    var discount = 0;
    if (selectedPromo) discount = selectedPromo.PhanTramGiam || 0;
    var total = price * nights;
    var discountAmt = total * discount / 100;
    var finalTotal = total - discountAmt;

    var set = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val; };
    set('summaryPricePerNight', price.toLocaleString('vi-VN') + 'đ');
    set('summaryNights', nights + ' đêm');
    set('summaryNightsLabel', nights + ' đêm');
    set('summarySubtotal', total.toLocaleString('vi-VN') + 'đ');
    var discountRow = document.getElementById('summaryDiscountRow');
    if (discountRow) discountRow.style.display = discount > 0 ? '' : 'none';
    set('summaryDiscount', '-' + discountAmt.toLocaleString('vi-VN') + 'đ');
    set('summaryTotal', finalTotal.toLocaleString('vi-VN') + 'đ');

    var summaryRoom = document.getElementById('summaryRoom');
    if (summaryRoom && room) {
      summaryRoom.innerHTML = '<img src="../images/room-standard.png" alt="Phòng" style="width:60px;height:40px;object-fit:cover;border-radius:6px;">' +
        '<div><strong>Phòng ' + room.SoPhong + '</strong><br><small>' + room.TenLoaiPhong + ' · Tầng ' + room.Tang + '</small></div>';
    }
    set('summaryCheckin', checkin && checkin.value ? formatDate(checkin.value) : '—');
    set('summaryCheckout', checkout && checkout.value ? formatDate(checkout.value) : '—');
    set('summaryNights', nights.toString());
  }

  function formatDate(dateStr) {
    var d = new Date(dateStr);
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }

  ['phongSelect', 'checkinDate', 'checkoutDate', 'maKhuyenMai', 'guestCount'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener('change', updateSummary); el.addEventListener('input', updateSummary); }
  });

  // ========== CHECK PROMO CODE ==========
  var promoInput = document.getElementById('maKhuyenMai');
  if (promoInput) {
    promoInput.addEventListener('change', function () {
      var code = promoInput.value.trim();
      if (!code) { selectedPromo = null; updateSummary(); return; }
      fetch('/api/khuyen-mai/kiem-tra/' + encodeURIComponent(code))
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            selectedPromo = res.data;
            alert('Áp dụng mã ' + code + ' thành công! Giảm ' + res.data.PhanTramGiam + '%');
          } else {
            selectedPromo = null;
            alert('Mã khuyến mãi không hợp lệ hoặc đã hết hạn!');
          }
          updateSummary();
        })
        .catch(function () { selectedPromo = null; updateSummary(); });
    });
  }

  // ========== SUBMIT BOOKING TO API ==========
  var bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var phong = document.getElementById('phongSelect');
      var agreeTerms = document.getElementById('agreeTerms');
      if (!agreeTerms || !agreeTerms.checked) { alert('Vui lòng đồng ý với điều khoản!'); return; }

      var token = localStorage.getItem('hanhotel_token');
      if (!token) { alert('Vui lòng đăng nhập trước khi đặt phòng!'); window.location.href = 'Ntd_dang-nhap.html'; return; }

      var room = allRooms.find(function (r) { return r.MaPhong == phong.value; });
      var userInfo = JSON.parse(localStorage.getItem('hanhotel_user') || '{}');
      var maKH = (userInfo.MaKhachHang) || (userInfo.userInfo && userInfo.userInfo.MaKhachHang) || '';
      if (!maKH) { alert('Không tìm thấy thông tin khách hàng. Vui lòng đăng nhập lại!'); return; }
      var bookingData = {
        MaKhachHang: parseInt(maKH),
        MaPhong: parseInt(phong.value),
        NgayNhanPhong: document.getElementById('checkinDate').value,
        NgayTraPhong: document.getElementById('checkoutDate').value,
        MaKhuyenMai: selectedPromo ? selectedPromo.MaKhuyenMai : null,
        TienCoc: 0
      };

      fetch('/api/dat-phong', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify(bookingData)
      })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success) {
          alert('Đặt phòng thành công! Mã đặt phòng: ' + res.data.MaDatPhong + '\nChúng tôi sẽ liên hệ xác nhận qua email.');
          window.location.href = 'Ntd_tai-khoan.html';
        } else {
          alert('Đặt phòng thất bại: ' + (res.message || 'Lỗi không xác định.'));
        }
      })
      .catch(function () { alert('Lỗi kết nối server. Vui lòng thử lại.'); });
    });
  }

  showStep(1);
});
