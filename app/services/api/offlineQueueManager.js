import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_QUEUE_KEY = '@tradesetu_offline_queue';

let isProcessing = false;
const queueListeners = new Set();

/**
 * Helper to safely sanitize request headers & data for JSON storage
 */
const sanitizePayload = (data) => {
  if (!data) return null;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch (e) {
      return data;
    }
  }
  if (typeof data === 'object' && !(data instanceof FormData)) {
    return data;
  }
  // If FormData, we cannot serialize JS functions/files directly to AsyncStorage.
  // Record raw details indicator.
  return '[FormData Payload]';
};

export const offlineQueueManager = {
  /**
   * Get all queued offline requests
   * @returns {Promise<Array>} List of queued request objects
   */
  async getQueue() {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('[offlineQueueManager] Error reading queue:', error);
      return [];
    }
  },

  /**
   * Save queue to storage and notify listeners
   */
  async saveQueue(queue) {
    try {
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
      this.notifyListeners(queue.length);
    } catch (error) {
      console.error('[offlineQueueManager] Error saving queue:', error);
    }
  },

  /**
   * Enqueue a failed network request for offline retry
   * @param {Object} config - Axios request config
   */
  async enqueueRequest(config) {
    // Only queue write/mutation methods by default
    const method = (config.method || 'get').toUpperCase();
    if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      return null;
    }

    try {
      const queue = await this.getQueue();

      // Check for duplicate pending request (same url and method within last 10 seconds)
      const now = Date.now();
      const isDuplicate = queue.some(
        item => item.url === config.url &&
                item.method === method &&
                (now - item.timestamp) < 10000
      );

      if (isDuplicate) {
        console.log('[offlineQueueManager] Duplicate request detected, skipping enqueue.');
        return null;
      }

      const queueItem = {
        id: `${now}_${Math.random().toString(36).substr(2, 9)}`,
        url: config.url,
        method: method,
        data: sanitizePayload(config.data),
        params: config.params || null,
        headers: config.headers ? { ...config.headers } : {},
        timestamp: now,
        retryCount: 0,
      };

      // Strip non-serializable headers
      delete queueItem.headers.Authorization;
      delete queueItem.headers['X-Session-ID'];

      queue.push(queueItem);
      await this.saveQueue(queue);
      console.log(`[offlineQueueManager] Enqueued offline request: ${method} ${config.url}. Total queued: ${queue.length}`);
      return queueItem;
    } catch (error) {
      console.error('[offlineQueueManager] Error enqueueing request:', error);
      return null;
    }
  },

  /**
   * Process all queued requests sequentially when online
   * @param {Function} axiosInstance - Axios instance to execute requests
   */
  async processQueue(axiosInstance) {
    if (isProcessing) {
      console.log('[offlineQueueManager] Queue processing is already in progress.');
      return;
    }

    isProcessing = true;
    try {
      let queue = await this.getQueue();
      if (queue.length === 0) {
        isProcessing = false;
        return;
      }

      console.log(`[offlineQueueManager] Starting offline queue sync (${queue.length} item(s))...`);

      const remainingQueue = [];

      for (const item of queue) {
        try {
          console.log(`[offlineQueueManager] Syncing queued item ${item.id}: ${item.method} ${item.url}`);

          await axiosInstance({
            url: item.url,
            method: item.method,
            data: item.data === '[FormData Payload]' ? null : item.data,
            params: item.params,
            headers: {
              ...item.headers,
              'X-Offline-Synced': 'true',
            },
          });

          console.log(`[offlineQueueManager] Successfully synced ${item.id}`);
        } catch (error) {
          // NOTE: axiosInstance's normalizeError attaches fake status 0 / 408 to error.response
          // when the request never reached the server, so check status codes explicitly.
          const errStatus = error.response?.status;
          const isTransientError =
            !error.response ||
            errStatus === 0 ||
            errStatus === 408 ||
            errStatus === 502 ||
            errStatus === 503 ||
            errStatus === 504 ||
            error.message === 'Network Error' ||
            error.code === 'ECONNABORTED';

          if (isTransientError) {
            console.warn(`[offlineQueueManager] Network/server unavailable while syncing ${item.id}. Halting queue processing.`);
            // Keep current item and remaining items in queue without burning retryCount
            const currentIndex = queue.indexOf(item);
            remainingQueue.push(...queue.slice(currentIndex));
            break;
          } else {
            console.error(`[offlineQueueManager] Permanent error (Status ${error.response?.status}) for ${item.id}:`, error.message);
            item.retryCount = (item.retryCount || 0) + 1;
            if (item.retryCount < 3) {
              remainingQueue.push(item);
            } else {
              console.warn(`[offlineQueueManager] Item ${item.id} exceeded max retries (3), discarding.`);
            }
          }
        }
      }

      await this.saveQueue(remainingQueue);
      console.log(`[offlineQueueManager] Offline queue sync finished. Remaining items: ${remainingQueue.length}`);
    } catch (error) {
      console.error('[offlineQueueManager] Error during queue processing:', error);
    } finally {
      isProcessing = false;
    }
  },

  /**
   * Clear all queued requests
   */
  async clearQueue() {
    try {
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
      this.notifyListeners(0);
      console.log('[offlineQueueManager] Offline queue cleared.');
    } catch (error) {
      console.error('[offlineQueueManager] Error clearing queue:', error);
    }
  },

  /**
   * Subscribe to queue size updates
   */
  subscribe(listener) {
    queueListeners.add(listener);
    // Send current length immediately on subscribe
    this.getQueue().then(queue => listener(queue.length));
    return () => queueListeners.delete(listener);
  },

  /**
   * Notify subscribers of updated queue count
   */
  notifyListeners(count) {
    queueListeners.forEach(listener => {
      try {
        listener(count);
      } catch (e) {
        console.error('[offlineQueueManager] Listener error:', e);
      }
    });
  },
};

export default offlineQueueManager;
