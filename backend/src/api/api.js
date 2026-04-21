import axios from "axios";

// Backend URL (LAN access)
const API_URL = import.meta.env.VITE_API_URL || "http://10.10.117.234:5000";

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// API calls
export const getUsers = () => api.get("/users");

export const getActivities = (params) =>
  api.get("/activities", { params });

export const getTopWebsites = (params) =>
  api.get("/top-websites", { params });

export const getDailyActivity = (params) =>
  api.get("/daily-activity", { params });

export const getStudentSummary = (username) =>
  api.get(`/student-summary/${username}`);