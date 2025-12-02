import axios from "axios";

const API_URL = "http://localhost:5000/api";

// access token stored in-memory; persisted optionally in sessionStorage
let accessToken = sessionStorage.getItem('accessToken') || null;

export const setAccessToken = (token) => {
  accessToken = token;
  try { sessionStorage.setItem('accessToken', token); } catch { /* ignore storage errors */ }
};

export const getAccessToken = () => accessToken;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // send httpOnly refresh cookie
});

// Add request interceptor to include token in all requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- FIX ---
// This function was using the wrong 'axios' instance. 
// I've changed it to use your 'api' instance.
export const registerPassenger = (passengerData) => {
  return api.post("/auth/register", passengerData);
};

export const createEmergencyReport = (reportData) => {
  return api.post("/reports", reportData);
};

export const getAllReports = () => {
  return api.get("/reports");
};

export const getReportById = (id) => {
  return api.get(`/reports/${id}`);
};

export const getMyReports = () => {
  return api.get("/reports/my-reports");
};

export const updateReportStatus = (id, newStatus) => {
  return api.put(`/reports/${id}`, { status: newStatus });
};

export const sendPassengerOtp = (passengerData) => {
  return api.post("/auth/register", passengerData);
};

export const verifyPassengerOtp = (otpData) => {
  return api.post("/auth/verify-otp", otpData);
};

export const sendSosAlert = (sosData) => {
  // sosData will be { location, passengerDetails }
  return api.post("/reports/sos", sosData);
};

// --- NEW (Fixes your error) ---
// This is the missing logout function that Navbar.jsx needs.
export const logout = async () => {
  try {
    // 1. Call the backend to clear the httpOnly cookie
    await api.post("/auth/logout");
  } catch (error) {
    console.error("Server logout failed:", error);
    // Continue with client-side cleanup regardless
  }

  // 2. Clear all session data from the client
  accessToken = null;
  try {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('user'); // This is what AuthStatus component checks
  } catch {
    /* ignore storage errors */
  }
};

// --- NEW (For our next step) ---
// This function will call your new admin login endpoint
export const adminLogin = (loginData) => {
  // loginData will be { adminEmail, adminPassword }
  return api.post("/auth/admin-login", loginData);
};


export default api;