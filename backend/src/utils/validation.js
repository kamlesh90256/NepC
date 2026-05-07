// Input validation utility
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePhone(phone) {
  // Nepal phone format: +977... or 98... (10 digits mobile)
  const re = /^(\+977|0)?[0-9]{10}$/;
  return re.test(phone.replace(/\s|-/g, ''));
}

function validatePassword(password) {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 digit
  return password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password);
}

function sanitizeInput(input) {
  // Basic sanitization to prevent injection
  return String(input).trim().slice(0, 1000);
}

module.exports = { validateEmail, validatePhone, validatePassword, sanitizeInput };
