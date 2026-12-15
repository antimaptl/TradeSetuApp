/**
 * Helper to check if a string contains HTML structure.
 * Useful to detect raw server/nginx error pages.
 * 
 * @param {string} str - The string to check
 * @returns {boolean} True if the string is HTML
 */
export const isHtmlString = (str) => {
  if (typeof str !== 'string') return false;
  const trimmed = str.trim().toLowerCase();
  return (
    trimmed.startsWith('<!doctype html') ||
    trimmed.startsWith('<html') ||
    trimmed.includes('<html>') ||
    trimmed.includes('<body') ||
    trimmed.includes('<head>') ||
    trimmed.includes('<title>') ||
    /<[a-z][\s\S]*>/i.test(str)
  );
};

/**
 * Maps HTTP status codes to user-friendly messages.
 * 
 * @param {number} status - The HTTP status code
 * @returns {string} User-friendly error message
 */
export const getFriendlyMessageForStatus = (status) => {
  switch (status) {
    case 400:
      return 'The request was invalid. Please check your input and try again.';
    case 401:
      return 'Your session has expired. Please log in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested page or resource could not be found.';
    case 405:
      return 'This request method is not supported by our servers.';
    case 408:
      return 'The server took too long to respond. Please try again.';
    case 422:
      return 'Validation failed. Please correct the highlighted errors.';
    case 429:
      return 'Too many requests. Please slow down and try again later.';
    case 500:
      return 'Our servers encountered an internal error. Our team has been notified. Please try again later.';
    case 502:
      return 'The server is temporarily busy or undergoing maintenance. Please try again shortly.';
    case 503:
      return 'Service is temporarily unavailable. Please try again in a few moments.';
    case 504:
      return 'The gateway timed out waiting for a response from the server. Please try again.';
    default:
      if (status >= 500) {
        return 'A server error occurred. Please try again later.';
      }
      return 'An unexpected error occurred. Please try again.';
  }
};

/**
 * Helper utility to extract detailed error messages from API responses.
 * Supported error formats include Laravel, Django, standard NestJS, Express, standard Axios, and custom objects/arrays.
 * 
 * @param {Object} error - The axios error object
 * @param {string} defaultMessage - The fallback message if no details are found
 * @returns {string} Highly descriptive error message
 */
export const extractErrorMessage = (error, defaultMessage = 'An error occurred') => {
  if (error?.response?.data) {
    const data = error.response.data;

    // 1. If it's a string, return it directly if it is not HTML
    if (typeof data === 'string') {
      if (isHtmlString(data)) {
        return getFriendlyMessageForStatus(error.response.status);
      }
      return data;
    }

    // 2. If it has a specific 'message' property (common in Express / NestJS)
    if (data.message) {
      if (Array.isArray(data.message)) {
        return data.message.join(', ');
      }
      if (typeof data.message === 'string') {
        if (isHtmlString(data.message)) {
          return getFriendlyMessageForStatus(error.response.status);
        }
        return data.message;
      }
    }

    // 3. If it has an 'error' property (common in Django / Flask / some Node APIs)
    if (data.error) {
      if (typeof data.error === 'string') {
        if (isHtmlString(data.error)) {
          return getFriendlyMessageForStatus(error.response.status);
        }
        return data.error;
      }
      if (typeof data.error === 'object') {
        return JSON.stringify(data.error);
      }
    }

    // 4. If it has a 'errors' property containing validation messages (Laravel / Rails / ASP.NET)
    if (data.errors) {
      if (typeof data.errors === 'object') {
        // Extract all messages from validation object
        const messages = [];
        for (const key in data.errors) {
          if (Array.isArray(data.errors[key])) {
            messages.push(`${key}: ${data.errors[key].join(', ')}`);
          } else if (typeof data.errors[key] === 'string') {
            messages.push(`${key}: ${data.errors[key]}`);
          } else {
            messages.push(`${key}: ${JSON.stringify(data.errors[key])}`);
          }
        }
        if (messages.length > 0) {
          return messages.join('\n');
        }
      } else if (Array.isArray(data.errors)) {
        return data.errors.map(err => (typeof err === 'string' ? err : err.message || JSON.stringify(err))).join(', ');
      } else if (typeof data.errors === 'string') {
        if (isHtmlString(data.errors)) {
          return getFriendlyMessageForStatus(error.response.status);
        }
        return data.errors;
      }
    }

    // 5. If it has a 'msg' property
    if (data.msg && typeof data.msg === 'string') {
      if (isHtmlString(data.msg)) {
        return getFriendlyMessageForStatus(error.response.status);
      }
      return data.msg;
    }

    // 6. Try to find any string values in the response object
    if (typeof data === 'object') {
      const values = Object.values(data);
      const stringValues = values.filter(v => typeof v === 'string');
      if (stringValues.length > 0) {
        // Filter out any HTML strings from search
        const nonHtmlValues = stringValues.filter(v => !isHtmlString(v));
        if (nonHtmlValues.length > 0) {
          return nonHtmlValues.join(', ');
        }
      }
      return getFriendlyMessageForStatus(error.response.status);
    }
  }

  // Fallback to error message, checking if it is HTML
  const fallback = error?.message;
  if (fallback && isHtmlString(fallback)) {
    return getFriendlyMessageForStatus(error?.response?.status || 500);
  }

  return fallback || defaultMessage;
};

/**
 * Normalizes an Axios error object so that error.message and error.response.data
 * contain clean, user-friendly messages instead of raw HTML or technical tracebacks.
 * 
 * @param {Object} error - The Axios error object
 * @returns {Object} The normalized error object
 */
export const normalizeError = (error) => {
  if (!error) return error;

  // 1. Network / Connection Errors
  if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
    const timeoutMsg = 'The connection timed out. Please check your internet connection and try again.';
    error.message = timeoutMsg;
    if (error.response) {
      error.response.data = { message: timeoutMsg, error: timeoutMsg };
    } else {
      error.response = { status: 408, data: { message: timeoutMsg, error: timeoutMsg } };
    }
    return error;
  }

  if (error.message === 'Network Error' || !error.response) {
    const networkMsg = 'Network error. Please make sure you are connected to the internet and try again.';
    error.message = networkMsg;
    if (error.response) {
      error.response.data = { message: networkMsg, error: networkMsg };
    } else {
      error.response = { status: 0, data: { message: networkMsg, error: networkMsg } };
    }
    return error;
  }

  // 2. HTTP Error Responses
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    let hasHtml = false;
    let friendlyMessage = getFriendlyMessageForStatus(status);

    if (data) {
      if (typeof data === 'string' && isHtmlString(data)) {
        hasHtml = true;
      } else if (typeof data === 'object') {
        const msg = data.message || data.error || data.msg;
        if (typeof msg === 'string' && isHtmlString(msg)) {
          hasHtml = true;
        }
      }
    } else {
      error.response.data = { message: friendlyMessage, error: friendlyMessage };
    }

    if (hasHtml) {
      error.response.data = {
        message: friendlyMessage,
        error: friendlyMessage,
      };
      error.message = friendlyMessage;
    } else {
      // Use extractErrorMessage to standardize error.message
      const extracted = extractErrorMessage(error);
      if (extracted) {
        error.message = extracted;
      }
    }
  }

  return error;
};
