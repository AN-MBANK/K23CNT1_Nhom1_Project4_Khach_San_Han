// ============================================================
// HAN Hotel - API Calling Utility (TACH BIEU)
// 
// Frontend goi API den Backend server
// Server serve frontend + API tren cung 1 port nen dung relative path
// ============================================================

// === CAU HINH API BASE URL ===
// Frontend va Backend chay tren cung 1 Express server nen dung relative path
var API_BASE_URL = '/api';

var API = {
  // Lay token tu localStorage (luu sau khi dang nhap)
  getToken: function() {
    return localStorage.getItem('hanhotel_token') || '';
  },

  // Luu thong tin user sau khi dang nhap thanh cong
  saveUser: function(data) {
    localStorage.setItem('hanhotel_user', JSON.stringify(data));
  },

  // Lay thong tin user hien tai
  getUser: function() {
    try {
      return JSON.parse(localStorage.getItem('hanhotel_user') || 'null');
    } catch(e) {
      return null;
    }
  },

  // Xoa thong tin user (dang xuat)
  clearUser: function() {
    localStorage.removeItem('hanhotel_token');
    localStorage.removeItem('hanhotel_user');
  },

  // Kiem tra da dang nhap chua
  isLoggedIn: function() {
    return !!this.getToken();
  },

  get: function(path) {
    return this._call('GET', path);
  },

  post: function(path, body) {
    return this._call('POST', path, body);
  },

  put: function(path, body) {
    return this._call('PUT', path, body);
  },

  delete: function(path) {
    return this._call('DELETE', path);
  },

  _call: function(method, path, body) {
    var token = this.getToken();
    var opts = {
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };

    // Them token vao header neu co (cho cac API can xac thuc)
    if (token) {
      opts.headers['Authorization'] = 'Bearer ' + token;
    }

    if (body && method !== 'GET') {
      opts.body = JSON.stringify(body);
    }

    return fetch(API_BASE_URL + path, opts)
      .then(function(res) {
        if (res.status === 204) return { success: true };
        return res.json().then(function(data) {
          if (!res.ok) {
            showToast(data.message || 'Có lỗi xảy ra', 'error');
            return null;
          }
          return data;
        });
      })
      .catch(function(err) {
        console.error('API Error:', err);
        showToast('Không thể kết nối đến server API', 'error');
        return null;
      });
  }
};

// ============================================================
// Auth alias - dung boi Ntd_lich-su, Ntd_danh-gia, Ntd_theo-doi
// ============================================================
var Auth = {
  getToken: function() {
    return API.getToken();
  },
  getMaKhachHang: function() {
    var user = API.getUser();
    if (!user) return '';
    // user co the la { userInfo: { MaKhachHang } } hoac { MaKhachHang }
    if (user.userInfo && user.userInfo.MaKhachHang) return user.userInfo.MaKhachHang;
    if (user.MaKhachHang) return user.MaKhachHang;
    return '';
  }
};

// ============================================================
// Toast Notification System
// ============================================================

var _toastContainer = null;

function getToastContainer() {
  if (!_toastContainer) {
    _toastContainer = document.createElement('div');
    _toastContainer.id = 'toast-container';
    _toastContainer.style.cssText = 'position:fixed;top:1rem;right:1rem;z-index:9999;display:flex;flex-direction:column;gap:0.5rem;pointer-events:none;';
    document.body.appendChild(_toastContainer);
  }
  return _toastContainer;
}

function showToast(message, type) {
  type = type || 'info';
  var container = getToastContainer();
  var toast = document.createElement('div');
  var bgColor = type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#f59e0b';
  var icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  toast.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:0.5rem;padding:0.75rem 1.25rem;border-radius:0.75rem;background:#fff;color:#111;box-shadow:0 10px 15px rgba(0,0,0,0.1);font-size:0.875rem;transform:translateX(120%);transition:transform 300ms ease;min-width:250px;';
  toast.innerHTML = '<span style="width:1.5rem;height:1.5rem;border-radius:50%;background:' + bgColor + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:bold;flex-shrink:0;">' + icon + '</span><span>' + message + '</span>';
  container.appendChild(toast);

  requestAnimationFrame(function() {
    toast.style.transform = 'translateX(0)';
  });

  setTimeout(function() {
    toast.style.transform = 'translateX(120%)';
    setTimeout(function() {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3000);
}
