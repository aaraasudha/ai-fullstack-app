const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken(): string | null {
  return localStorage.getItem("civicchain_token");
}

// ===== ADDED TOKEN HELPERS =====

export function setToken(token: string) {
  localStorage.setItem("civicchain_token", token);
}

export function removeToken() {
  localStorage.removeItem("civicchain_token");
}

export function logoutUser() {
  removeToken();
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

// ===============================

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(res: Response) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

// Auth
export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  role: "citizen" | "authority";
  department?: string;
}) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

// Issues
export async function getIssues(department?: string) {
  const url = department 
    ? `${API_BASE}/issues?department=${department}` 
    : `${API_BASE}/issues`;
  const res = await fetch(url, {
    headers: { ...authHeaders() },
  });
  return handleResponse(res);
}

export async function getIssue(id: string) {
  const res = await fetch(`${API_BASE}/issues/${id}`, {
    headers: { ...authHeaders() },
  });
  return handleResponse(res);
}

export async function getMyIssues() {
  const res = await fetch(`${API_BASE}/issues/mine`, {
    headers: { ...authHeaders() },
  });
  return handleResponse(res);
}

export async function createIssue(formData: FormData) {
  const res = await fetch(`${API_BASE}/issues`, {
    method: "POST",
    headers: { ...authHeaders() },
    body: formData,
  });
  return handleResponse(res);
}

export async function updateIssueStatus(id: string, status: string) {
  const res = await fetch(`${API_BASE}/issues/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export async function upvoteIssue(id: string) {
  const res = await fetch(`${API_BASE}/issues/${id}/vote`, {
    method: "PUT",
    headers: { ...authHeaders() },
  });
  return handleResponse(res);
}

export async function deleteIssue(id: string) {
  const res = await fetch(`${API_BASE}/issues/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  });
  return handleResponse(res);
}