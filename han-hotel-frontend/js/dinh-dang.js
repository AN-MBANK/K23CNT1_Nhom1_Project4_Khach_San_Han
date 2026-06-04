// ============================================================
// HAN Hotel - Formatting Utility Functions
// ============================================================

function formatVND(amount) {
  if (amount === null || amount === undefined) return '0 đ';
  return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('vi-VN');
}

function getStatusColor(status) {
  switch (status) {
    case 'Trong': return 'bg-green-100 text-green-800';
    case 'Da dat': return 'bg-yellow-100 text-yellow-800';
    case 'Dang su dung': return 'bg-blue-100 text-blue-800';
    case 'Chua xac nhan': return 'bg-orange-100 text-orange-800';
    case 'Da xac nhan': return 'bg-green-100 text-green-800';
    case 'Da tra phong': return 'bg-gray-100 text-gray-800';
    case 'Da huy': return 'bg-red-100 text-red-800';
    case 'Hoat dong': return 'bg-green-100 text-green-800';
    case 'Dang ap dung': return 'bg-green-100 text-green-800';
    case 'Chua bat dau': return 'bg-gray-100 text-gray-800';
    case 'Het han': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

function getRoomImage(tenLoaiPhong) {
  if (!tenLoaiPhong) return '../images/room-standard.png';
  var name = tenLoaiPhong.toLowerCase();
  if (name.includes('suite')) return '../images/room-suite.png';
  if (name.includes('deluxe')) return '../images/room-deluxe.png';
  if (name.includes('superior')) return '../images/room-superior.png';
  return '../images/room-standard.png';
}

function getServiceImage(name) {
  if (!name) return '../images/service-restaurant.png';
  var lower = name.toLowerCase();
  if (lower.includes('nha hang') || lower.includes('nhà hàng') || lower.includes('buffet') || lower.includes('restaurant') || lower.includes('ăn') || lower.includes('an')) return '../images/service-restaurant.png';
  if (lower.includes('spa') || lower.includes('massage')) return '../images/service-spa.png';
  if (lower.includes('boi') || lower.includes('bơi') || lower.includes('pool')) return '../images/service-pool.png';
  if (lower.includes('the hinh') || lower.includes('thể hình') || lower.includes('gym')) return '../images/service-gym.png';
  return '../images/service-restaurant.png';
}
