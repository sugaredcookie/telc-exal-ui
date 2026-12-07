/**
 * Centralized Token Service
 * Handles all token operations for both admin and student authentication
 */

export type UserType = 'admin' | 'student';

/**
 * Get the current authentication token
 * Checks both admin_token and student_token, returns the first available
 */
export const getToken = (): string | null => {
  const possibleKeys = ['auth_token', 'token', 'admin_token', 'student_token'];
  
  for (const key of possibleKeys) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'string') return parsed;
        if (parsed?.token) return parsed.token;
      } catch {
        return raw;
      }
    }
  }
  return null;
};

/**
 * Get token for a specific user type
 */
export const getTokenByType = (userType: UserType): string | null => {
  const key = userType === 'admin' ? 'admin_token' : 'student_token';
  const raw = localStorage.getItem(key);
  
  if (!raw) return null;
  
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    if (parsed?.token) return parsed.token;
    return raw;
  } catch {
    return raw;
  }
};

/**
 * Set token for a specific user type
 * Accepts any token shape; non-string values are JSON-stringified before storage.
 */
export const setToken = (token: unknown, userType: UserType, additionalData?: Record<string, any>): void => {
  const tokenToStore = typeof token === 'string' ? token : JSON.stringify(token);
  
  // Set primary token key
  const primaryKey = userType === 'admin' ? 'admin_token' : 'student_token';
  localStorage.setItem(primaryKey, tokenToStore);
  
  // Also set shared auth_token for axios interceptor
  localStorage.setItem('auth_token', tokenToStore);
  
  // Store additional user data if provided
  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        localStorage.setItem(key, String(value));
      }
    });
  }
};

/**
 * Clear all tokens and user data
 */
export const clearAllTokens = (): void => {
  const keysToRemove = [
    'auth_token',
    'token',
    'admin_token',
    'student_token',
    'admin_name',
    'student_name',
    'student_email',
    'username',
    'role',
    'user',
    'refreshToken',
  ];
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
};

/**
 * Clear tokens for a specific user type
 */
export const clearTokensByType = (userType: UserType): void => {
  if (userType === 'admin') {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_name');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
  } else {
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_name');
    localStorage.removeItem('student_email');
    localStorage.removeItem('user');
  }
  
  // Clear shared token if no other token exists
  const hasAdminToken = localStorage.getItem('admin_token');
  const hasStudentToken = localStorage.getItem('student_token');
  
  if (!hasAdminToken && !hasStudentToken) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
  }
};


/**
 * Check if user is authenticated (any type)
 */
export const isAuthenticated = (): boolean => {
  return getToken() !== null;
};

/**
 * Check if specific user type is authenticated
 */
export const isAuthenticatedByType = (userType: UserType): boolean => {
  return getTokenByType(userType) !== null;
};

/**
 * Get current user type based on available tokens
 */
export const getCurrentUserType = (): UserType | null => {
  if (getTokenByType('admin')) return 'admin';
  if (getTokenByType('student')) return 'student';
  return null;
};




/**
 * Get admin name
 */
export const getAdminName = (): string | null => {
  return localStorage.getItem('admin_name');
};

/**
 * Get student name
 */
export const getStudentName = (): string | null => {
  return localStorage.getItem('student_name');
};

/**
 * Get current logged-in user name (admin or student)
 */
export const getCurrentUserName = (): string | null => {
  if (getTokenByType('admin')) {
    return getAdminName();
  }
  if (getTokenByType('student')) {
    return getStudentName();
  }
  return null;
};
