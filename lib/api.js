import { authClient } from "./auth-client";
import { SERVER_URL } from "./serverUrl";

export async function getAuthToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  return data.token;
}

export async function apiFetch(path, options = {}) {
  const { authRequired = true, headers = {}, body, ...rest } = options;

  const finalHeaders = { ...headers };
  if (authRequired) {
    const token = await getAuthToken();
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body && !isFormData && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const res = await fetch(`${SERVER_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body && !isFormData && typeof body !== "string" ? JSON.stringify(body) : body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code;
    err.data = data;
    throw err;
  }

  return data;
}

export async function uploadImageToImgBB(file) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${SERVER_URL}/api/upload/image`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) {
    throw new Error(data.message || "Failed to upload image.");
  }
  return data.url;
}
