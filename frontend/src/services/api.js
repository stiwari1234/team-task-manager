const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers ?? {})
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function queryString(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  const text = params.toString();
  return text ? `?${text}` : "";
}

export function login(credentials) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
}

export function register(payload) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getProfile(token) {
  return request("/auth/me", {
    headers: authHeaders(token)
  });
}

export function getDashboard(token) {
  return request("/dashboard", {
    headers: authHeaders(token)
  });
}

export function getProjects(token) {
  return request("/projects", {
    headers: authHeaders(token)
  });
}

export function createProject(token, payload) {
  return request("/projects", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
}

export function updateProjectMembers(token, projectId, memberIds) {
  return request(`/projects/${projectId}/members`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ memberIds })
  });
}

export function getTasks(token, filters = {}) {
  return request(`/tasks${queryString(filters)}`, {
    headers: authHeaders(token)
  });
}

export function createTask(token, payload) {
  return request("/tasks", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
}

export function updateTask(token, taskId, payload) {
  return request(`/tasks/${taskId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
}

export function updateTaskStatus(token, taskId, status) {
  return request(`/tasks/${taskId}/status`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ status })
  });
}

export function deleteTask(token, taskId) {
  return request(`/tasks/${taskId}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });
}

export function getTeam(token) {
  return request("/team", {
    headers: authHeaders(token)
  });
}
