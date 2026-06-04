'use strict';

document.addEventListener('DOMContentLoaded', function () {
  // =============================================
  // Contact Form Validation & Submission
  // =============================================
  var contactForm = document.getElementById('contactForm');

  if (!contactForm) return;

  var nameInput = document.getElementById('contactName');
  var emailInput = document.getElementById('contactEmail');
  var phoneInput = document.getElementById('contactPhone');
  var subjectInput = document.getElementById('contactSubject');
  var messageInput = document.getElementById('contactMessage');

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // Clear previous error styles
    clearErrors();

    var errors = [];

    // Validate name
    if (!nameInput || nameInput.value.trim().length < 2) {
      errors.push('Họ tên phải có ít nhất 2 ký tự.');
      markError(nameInput);
    }

    // Validate email
    if (!emailInput || !isValidEmail(emailInput.value.trim())) {
      errors.push('Email không hợp lệ.');
      markError(emailInput);
    }

    // Validate phone
    if (!phoneInput || !isValidPhone(phoneInput.value.trim())) {
      errors.push('Số điện thoại không hợp lệ (nhập 10-11 số).');
      markError(phoneInput);
    }

    // Validate subject
    if (!subjectInput || subjectInput.value.trim().length < 3) {
      errors.push('Tiêu đề phải có ít nhất 3 ký tự.');
      markError(subjectInput);
    }

    // Validate message
    if (!messageInput || messageInput.value.trim().length < 10) {
      errors.push('Nội dung tin nhắn phải có ít nhất 10 ký tự.');
      markError(messageInput);
    }

    // Show errors if any
    if (errors.length > 0) {
      alert('Vui lòng sửa các lỗi sau:\n\n' + errors.join('\n'));
      return;
    }

    // All valid — simulate submission
    alert('Tin nhắn của bạn đã được gửi thành công!\n\n' +
      'Chúng tôi sẽ phản hồi trong vòng 24 giờ qua email ' + emailInput.value.trim() + '.');

    // Reset form
    contactForm.reset();
  });

  // =============================================
  // Validation Helpers
  // =============================================

  function isValidEmail(email) {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function isValidPhone(phone) {
    // Vietnamese phone: 10-11 digits, may start with 0 or +84
    var cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
    return /^0\d{9,10}$/.test(cleaned);
  }

  function markError(input) {
    if (!input) return;
    input.style.borderColor = 'var(--danger)';
    input.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.15)';

    // Clear error style on focus
    input.addEventListener('focus', function handler() {
      input.style.borderColor = '';
      input.style.boxShadow = '';
      input.removeEventListener('focus', handler);
    });
  }

  function clearErrors() {
    var inputs = contactForm.querySelectorAll('input, textarea');
    inputs.forEach(function (input) {
      input.style.borderColor = '';
      input.style.boxShadow = '';
    });
  }
});
