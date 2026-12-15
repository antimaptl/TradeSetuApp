import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'access_token';
const SESSION_ID_KEY = 'session_id';

/**
 * Token Storage Service
 * Manages access tokens and session IDs in AsyncStorage
 * Note: Refresh tokens are handled via HttpOnly cookies on the backend
 */

export const tokenStorage = {
  /**
   * Save access token to AsyncStorage
   * @param {string} token - JWT access token
   */
  async saveToken(token) {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error saving token:', error);
      throw error;
    }
  },

  /**
   * Get access token from AsyncStorage
   * @returns {Promise<string|null>} Access token or null
   */
  async getToken() {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      return token;
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  /**
   * Remove access token from AsyncStorage
   */
  async removeToken() {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error removing token:', error);
      throw error;
    }
  },

  /**
   * Save session ID to AsyncStorage
   * @param {string} sessionId - Unique session identifier
   */
  async saveSessionId(sessionId) {
    try {
      await AsyncStorage.setItem(SESSION_ID_KEY, sessionId);
    } catch (error) {
      console.error('Error saving session ID:', error);
      throw error;
    }
  },

  /**
   * Get session ID from AsyncStorage
   * @returns {Promise<string|null>} Session ID or null
   */
  async getSessionId() {
    try {
      const sessionId = await AsyncStorage.getItem(SESSION_ID_KEY);
      return sessionId;
    } catch (error) {
      console.error('Error getting session ID:', error);
      return null;
    }
  },

  /**
   * Remove session ID from AsyncStorage
   */
  async removeSessionId() {
    try {
      await AsyncStorage.removeItem(SESSION_ID_KEY);
    } catch (error) {
      console.error('Error removing session ID:', error);
      throw error;
    }
  },

  /**
   * Clear all auth data (token and session ID)
   */
  async clearAll() {
    try {
      await Promise.all([
        AsyncStorage.removeItem(TOKEN_KEY),
        AsyncStorage.removeItem(SESSION_ID_KEY),
      ]);
    } catch (error) {
      console.error('Error clearing auth data:', error);
      throw error;
    }
  },
};
