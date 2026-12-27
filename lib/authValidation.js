export function validateEmail(email) {
  const value = email.trim();
  if (!value) {
    return "Email is required.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return "Please enter a valid email address (for example, name@example.com).";
  }
  return "";
}

export function validateLoginPassword(password) {
  if (!password) {
    return "Password is required.";
  }
  return "";
}

export function validateRegisterName(name) {
  if (!name.trim() || name.trim().length < 2) {
    return "Full name must be at least 2 characters long.";
  }
  return "";
}

export function validateOptionalPhotoURL(photoURL) {
  const value = photoURL.trim();
  if (!value) {
    return "";
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "Photo URL must start with http:// or https://.";
    }
  } catch {
    return "Please provide a valid image URL.";
  }
  return "";
}

export function validateRegisterPassword(password) {
  if (!password || password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter (A-Z).";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter (a-z).";
  }
  return "";
}
