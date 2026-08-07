function resolveApiBase() {
  const raw = (import.meta.env.VITE_API_URL || "/api/v1")
    .trim()
    .replace(/\/+$/, "");
  if (!raw) return "/api/v1";
  if (raw.endsWith("/api/v1")) return raw;
  // Allow setting only the host, e.g. https://xxx.onrender.com
  if (/^https?:\/\//i.test(raw)) return `${raw}/api/v1`;
  return raw;
}

const API_BASE = resolveApiBase();

function getToken() {
  return localStorage.getItem("expense_token");
}

function buildQuery(params = {}) {
  const filtered = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  );
  const query = new URLSearchParams(filtered).toString();
  return query ? `?${query}` : "";
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: token }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const authApi = {
  signup: (body) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  getMe: () => request("/auth/me"),
  updateProfile: (body) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(body) }),
};

export const categoryApi = {
  getAll: () => request("/category/"),
  create: (body) =>
    request("/category/add", { method: "POST", body: JSON.stringify(body) }),
  remove: (id) => request(`/category/delete/${id}`, { method: "DELETE" }),
};

export const transactionApi = {
  getAll: (params = {}) => request(`/transaction/get-all${buildQuery(params)}`),
  create: (body) =>
    request("/transaction/add", { method: "POST", body: JSON.stringify(body) }),
  remove: (id) => request(`/transaction/delete/${id}`, { method: "DELETE" }),
  previewImport: (formData) => {
    const token = getToken();
    return fetch(`${API_BASE}/transaction/import/preview`, {
      method: "POST",
      headers: token ? { Authorization: token } : {},
      body: formData,
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Import preview failed");
      return data;
    });
  },
  confirmImport: (body) =>
    request("/transaction/import/confirm", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getImportHistory: () => request("/transaction/import/history"),
};

export const budgetApi = {
  getAll: (params = {}) => request(`/budget/get-all${buildQuery(params)}`),
  create: (body) =>
    request("/budget/add", { method: "POST", body: JSON.stringify(body) }),
};

export const reportApi = {
  getDashboard: (params = {}) =>
    request(`/reports/dashboard${buildQuery(params)}`),
  getReports: (params = {}) => request(`/reports${buildQuery(params)}`),
};
