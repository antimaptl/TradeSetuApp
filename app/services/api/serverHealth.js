import axios from 'axios';
import { API_CONFIG } from '../../constants/apiEndpoints';

const HEALTH_TIMEOUT_MS = 5000;
const SERVER_DOWN_STATUS_CODES = [502, 503, 504];

let inFlightCheck = null;

/**
 * Checks whether the TradeSetu backend BASE_URL is reachable without requiring
 * a dedicated /health endpoint.
 *
 * Uses raw axios (bypasses axiosInstance interceptors to avoid recursion).
 * Any HTTP response except 502/503/504 proves the server process is up.
 *
 * @returns {Promise<{ reachable: boolean, statusCode: number, reason: string | null }>}
 */
export const checkServerHealth = async () => {
  if (inFlightCheck) {
    return inFlightCheck;
  }

  inFlightCheck = (async () => {
    try {
      const response = await axios.get(API_CONFIG.BASE_URL, {
        timeout: HEALTH_TIMEOUT_MS,
        validateStatus: () => true,
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      });

      const statusCode = response?.status || 0;
      if (SERVER_DOWN_STATUS_CODES.includes(statusCode)) {
        console.log(`[serverHealth] Server unavailable (HTTP ${statusCode})`);
        return {
          reachable: false,
          statusCode,
          reason: `http_${statusCode}`,
        };
      }

      console.log(`[serverHealth] Server reachable (HTTP ${statusCode})`);
      return {
        reachable: true,
        statusCode,
        reason: null,
      };
    } catch (error) {
      const isTimeout =
        error?.code === 'ECONNABORTED' ||
        error?.message?.toLowerCase().includes('timeout');
      console.log(
        `[serverHealth] Server unreachable (${isTimeout ? 'timeout' : error?.message || 'network'})`
      );
      return {
        reachable: false,
        statusCode: 0,
        reason: isTimeout ? 'timeout' : 'unreachable',
      };
    } finally {
      inFlightCheck = null;
    }
  })();

  return inFlightCheck;
};

export { SERVER_DOWN_STATUS_CODES };
