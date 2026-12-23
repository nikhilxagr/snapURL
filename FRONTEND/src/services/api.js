import axios from "axios";

const rawApiBase = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const trimmedApiBase = rawApiBase.replace(/\/+$/, "");
const baseURL = trimmedApiBase.endsWith("/api")
  ? trimmedApiBase
  : `${trimmedApiBase}/api`;

export const AUTH_TOKEN_KEY = "snapurl_access_token";

let authTokenProvider = null;

export const setAuthTokenProvider = (provider) => {
  authTokenProvider = typeof provider === "function" ? provider : null;
};

export const getStoredAuthToken = () => {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
};

export const setStoredAuthToken = (token) => {
  if (typeof window === "undefined") return;
  if (!token) {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    return;
  }
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
};

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const isAuthEndpoint = (url = "") => {
  return ["/auth/me", "/auth/login", "/auth/register"].some((path) =>
    url.includes(path),
  );
};

const isAuthPage = () => {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return (
    path.startsWith("/login") ||
    path.startsWith("/register") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up")
  );
};

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    let token = "";
    if (authTokenProvider) {
      try {
        token = (await authTokenProvider()) || "";
      } catch {
        token = "";
      }
    } else {
      token = getStoredAuthToken();
    }

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !authTokenProvider) {
      setStoredAuthToken("");
      const requestUrl = error.config?.url || "";

      if (!isAuthEndpoint(requestUrl) && !isAuthPage()) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);

export default api;
