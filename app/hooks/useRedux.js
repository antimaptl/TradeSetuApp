/**
 * Custom Redux Hooks
 * Reusable hooks for common Redux operations
 */

import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import {
  loginRequest,
  logoutRequest,
  refreshTokenRequest,
  getSessionsRequest,
  revokeAllSessionsRequest,
  getUserProfileRequest,
  updateUserProfileRequest,
  changePasswordRequest,
  selectAuth,
  selectUser,
  selectApp,
  clearError,
  clearUserError,
} from '../store';

/**
 * Hook to handle authentication
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);

  const login = (credentials) => {
    dispatch(loginRequest(credentials));
  };

  const logout = () => {
    dispatch(logoutRequest());
  };

  const refreshToken = () => {
    dispatch(refreshTokenRequest());
  };

  const getSessions = () => {
    dispatch(getSessionsRequest());
  };

  const revokeAllSessions = () => {
    dispatch(revokeAllSessionsRequest());
  };

  const clearAuthError = () => {
    dispatch(clearError());
  };

  return {
    ...auth,
    login,
    logout,
    refreshToken,
    getSessions,
    revokeAllSessions,
    clearAuthError,
  };
};

/**
 * Hook to handle user profile
 */
export const useUser = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const getProfile = () => {
    dispatch(getUserProfileRequest());
  };

  const updateProfile = (updates) => {
    dispatch(updateUserProfileRequest(updates));
  };

  const changePassword = (passwordData) => {
    dispatch(changePasswordRequest(passwordData));
  };

  const clearErrors = () => {
    dispatch(clearUserError());
  };

  return {
    ...user,
    getProfile,
    updateProfile,
    changePassword,
    clearErrors,
  };
};

/**
 * Hook to check if user is authenticated
 */
export const useIsAuthenticated = () => {
  const { isAuthenticated } = useSelector(selectAuth);
  return isAuthenticated;
};

/**
 * Hook to get current user
 */
export const useCurrentUser = () => {
  const { user } = useSelector(selectAuth);
  return user;
};

/**
 * Hook to protect routes
 * Automatically redirects to login if not authenticated
 */
export const useProtectedRoute = (navigation) => {
  const { isAuthenticated } = useSelector(selectAuth);

  useEffect(() => {
    if (!isAuthenticated) {
      navigation.replace('SignIn');
    }
  }, [isAuthenticated, navigation]);

  return isAuthenticated;
};

/**
 * Hook to handle loading states
 */
export const useAuthLoading = () => {
  const { isLoading } = useSelector(selectAuth);
  return isLoading;
};

/**
 * Hook to handle errors
 */
export const useAuthError = () => {
  const { error } = useSelector(selectAuth);
  const dispatch = useDispatch();

  const clearAuthError = () => {
    dispatch(clearError());
  };

  return { error, clearAuthError };
};

/**
 * Hook to get app settings
 */
export const useAppSettings = () => {
  const app = useSelector(selectApp);
  return app;
};

/**
 * Hook to auto-logout on specific conditions
 */
export const useAutoLogout = (conditions = {}) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(selectAuth);

  useEffect(() => {
    const { onInactivity, inactivityTimeout = 900000 } = conditions; // 15 min default

    if (!isAuthenticated || !onInactivity) return;

    let timeoutId;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        dispatch(logoutRequest());
      }, inactivityTimeout);
    };

    resetTimer();

    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, conditions, dispatch]);
};

/**
 * Hook to sync auth state on app mount
 */
export const useSyncAuthState = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(selectAuth);

  useEffect(() => {
    if (isAuthenticated) {
      // Optionally refresh token or validate session on app mount
      dispatch(refreshTokenRequest());
    }
  }, []);

  return isAuthenticated;
};
