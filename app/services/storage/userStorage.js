import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = 'user_data';

/**
 * User Storage Service
 * Manages user data persistence in AsyncStorage
 */

export const userStorage = {
  /**
   * Save user data to AsyncStorage
   * @param {Object} user - User object with id, email, name, role, company_id
   */
  async saveUser(user) {
    try {
      const userString = JSON.stringify(user);
      await AsyncStorage.setItem(USER_KEY, userString);
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  },

  /**
   * Get user data from AsyncStorage
   * @returns {Promise<Object|null>} User object or null
   */
  async getUser() {
    try {
      const userString = await AsyncStorage.getItem(USER_KEY);
      if (userString) {
        return JSON.parse(userString);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  /**
   * Remove user data from AsyncStorage
   */
  async removeUser() {
    try {
      await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error('Error removing user:', error);
      throw error;
    }
  },

  /**
   * Update specific user fields
   * @param {Object} updates - Partial user object with fields to update
   */
  async updateUser(updates) {
    try {
      const currentUser = await this.getUser();
      if (currentUser) {
        const updatedUser = { ...currentUser, ...updates };
        await this.saveUser(updatedUser);
        return updatedUser;
      }
      return null;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },
};
