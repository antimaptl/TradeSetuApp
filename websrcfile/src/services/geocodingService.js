import axios from "axios";

/**
 * Geocoding Service using Nominatim (OpenStreetMap)
 * Free tier with rate limiting: 1 request per second
 */

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";
const USER_AGENT = "TradeSetu-App";

// Rate limiting: 1 request per second
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // milliseconds

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  lastRequestTime = Date.now();
};

/**
 * Search for locations by query string
 * @param {string} query - Search query (e.g., "Mumbai, India")
 * @param {number} limit - Maximum number of results (default: 5)
 * @returns {Promise<Array>} Array of location results
 */
export const searchLocation = async (query, limit = 5) => {
  if (!query || query.trim().length < 3) {
    return [];
  }

  try {
    await waitForRateLimit();

    const response = await axios.get(`${NOMINATIM_BASE_URL}/search`, {
      params: {
        q: query,
        format: "json",
        addressdetails: 1,
        limit: limit,
        countrycodes: "in", // Focus on India for truck transportation
      },
      headers: {
        "User-Agent": USER_AGENT,
      },
    });

    return response.data.map(item => ({
      place_id: item.place_id,
      display_name: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      type: item.type,
      address: item.address,
      formatted_address: item.display_name,
    }));
  } catch (error) {
    console.error("Error searching location:", error);
    throw new Error("Failed to search location. Please try again.");
  }
};

/**
 * Reverse geocoding - Get address from coordinates
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} Location details
 */
export const reverseGeocode = async (lat, lon) => {
  try {
    await waitForRateLimit();

    const response = await axios.get(`${NOMINATIM_BASE_URL}/reverse`, {
      params: {
        lat: lat,
        lon: lon,
        format: "json",
        addressdetails: 1,
      },
      headers: {
        "User-Agent": USER_AGENT,
      },
    });

    return {
      place_id: response.data.place_id,
      display_name: response.data.display_name,
      lat: parseFloat(response.data.lat),
      lon: parseFloat(response.data.lon),
      address: response.data.address,
      formatted_address: response.data.display_name,
    };
  } catch (error) {
    console.error("Error reverse geocoding:", error);
    throw new Error("Failed to get address from coordinates.");
  }
};

/**
 * Validate if coordinates are within India (approximate bounds)
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {boolean} True if coordinates are within India
 */
export const isWithinIndia = (lat, lon) => {
  // Approximate bounds of India
  const INDIA_BOUNDS = {
    north: 35.5,
    south: 6.5,
    east: 97.5,
    west: 68.0,
  };

  return (
    lat >= INDIA_BOUNDS.south &&
    lat <= INDIA_BOUNDS.north &&
    lon >= INDIA_BOUNDS.west &&
    lon <= INDIA_BOUNDS.east
  );
};

export default {
  searchLocation,
  reverseGeocode,
  isWithinIndia,
};
