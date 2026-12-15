// ============================================
// Secure Authentication Service
// ============================================
// This service manages authentication following the secure pattern
// with accessToken in memory and refreshToken in HttpOnly cookies

import axios from "axios";

const API_URL = process.env.REACT_APP_API_BASE_URL_DEV || process.env.REACT_APP_API_BASE_URL_PROD || "";

class AuthService {
  constructor() {
    this.accessToken = null;
    this.sessionId = null;
    this.isRefreshing = false;
    this.refreshSubscribers = [];
  }

  // ============================================
  // Login
  // ============================================
  async login(email, password) {
    try {
      const response = await axios.post(
        `${API_URL}/auth/login`,
        { email, password },
        {
          withCredentials: true, // IMPORTANT: Send and receive cookies
        }
      );

      const data = response.data;

      // Store in memory only (not in localStorage/sessionStorage)
      // Backend sends refreshToken as HttpOnly cookie automatically
      if (data.token && data.token.accessToken) {
        this.accessToken = data.token.accessToken;
        this.sessionId = data.sessionId;
      } else if (data.accessToken) {
        this.accessToken = data.accessToken;
        this.sessionId = data.sessionId;
      }

      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  // ============================================
  // Logout
  // ============================================
  async logout() {
    try {
      await axios.post(
        `${API_URL}/auth/logout`,
        {},
        {
          withCredentials: true, // Send cookie to backend
        }
      );

      // Clear memory storage
      this.accessToken = null;
      this.sessionId = null;
    } catch (error) {
      console.error("Logout error:", error);
      // Clear memory even if request fails
      this.accessToken = null;
      this.sessionId = null;
    }
  }

  // ============================================
  // Refresh Access Token
  // ============================================
  async refreshAccessToken() {
    if (this.isRefreshing) {
      // If already refreshing, wait for the current refresh to complete
      return new Promise((resolve) => {
        this.refreshSubscribers.push((token) => {
          resolve(token);
        });
      });
    }

    this.isRefreshing = true;

    try {
      const response = await axios.post(
        `${API_URL}/auth/refresh-token`,
        {},
        {
          withCredentials: true, // IMPORTANT: Send HttpOnly cookie
        }
      );

      const data = response.data;

      // Update tokens in memory
      if (data.token && data.token.accessToken) {
        this.accessToken = data.token.accessToken;
        this.sessionId = data.sessionId;
      } else if (data.accessToken) {
        this.accessToken = data.accessToken;
        this.sessionId = data.sessionId;
      }

      // Notify all subscribers that token is refreshed
      this.refreshSubscribers.forEach((callback) =>
        callback(this.accessToken)
      );
      this.refreshSubscribers = [];
      this.isRefreshing = false;

      return this.accessToken;
    } catch (error) {
      this.isRefreshing = false;
      this.refreshSubscribers = [];
      this.accessToken = null;
      this.sessionId = null;
      throw error;
    }
  }

  // ============================================
  // Get Active Sessions
  // ============================================
  async getActiveSessions() {
    try {
      const response = await axios.get(`${API_URL}/auth/sessions`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          "X-Session-ID": this.sessionId,
        },
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      console.error("Get sessions error:", error);
      throw error;
    }
  }

  // ============================================
  // Revoke All Sessions (Force logout from all devices)
  // ============================================
  async revokeAllSessions() {
    try {
      const response = await axios.post(
        `${API_URL}/auth/revoke-all-sessions`,
        {},
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "X-Session-ID": this.sessionId,
          },
          withCredentials: true,
        }
      );

      // Clear current session
      this.accessToken = null;
      this.sessionId = null;

      return response.data;
    } catch (error) {
      console.error("Revoke sessions error:", error);
      throw error;
    }
  }

  // ============================================
  // Get Access Token
  // ============================================
  getAccessToken() {
    return this.accessToken;
  }

  // ============================================
  // Get Session ID
  // ============================================
  getSessionId() {
    return this.sessionId;
  }

  // ============================================
  // Check if User is Authenticated
  // ============================================
  isAuthenticated() {
    return this.accessToken !== null;
  }

  // ============================================
  // Handle Authentication Failure
  // ============================================
  handleAuthenticationFailure() {
    this.accessToken = null;
    this.sessionId = null;

    // Clear any user data from localStorage
    localStorage.removeItem("authUser");

    console.warn("Authentication failed. Please login again.");
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
