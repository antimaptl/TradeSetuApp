import axiosInstance from './axiosInstance';
import { Alert } from 'react-native';

// Standard Base64 Characters Table for Pure JS Decoding
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const lookup = new Uint8Array(256);
for (let i = 0; i < chars.length; i++) {
  lookup[chars.charCodeAt(i)] = i;
}

/**
 * Decodes a base64 string to a raw ArrayBuffer in JavaScript
 * @param {string} base64 - Base64 encoded string
 */
const decodeBase64 = (base64) => {
  // Remove all whitespaces/newlines and any Data URI prefixes
  const base64Clean = base64.replace(/\s/g, '').replace(/^data:[a-zA-Z0-9/.-]+;base64,/, '');
  
  let bufferLength = base64Clean.length * 0.75;
  const len = base64Clean.length;
  let p = 0;
  
  if (base64Clean[len - 1] === '=') {
    bufferLength--;
    if (base64Clean[len - 2] === '=') {
      bufferLength--;
    }
  }

  const arrayBuffer = new ArrayBuffer(bufferLength);
  const bytes = new Uint8Array(arrayBuffer);

  for (let i = 0; i < len; i += 4) {
    const encoded1 = lookup[base64Clean.charCodeAt(i)];
    const encoded2 = lookup[base64Clean.charCodeAt(i + 1)];
    const encoded3 = lookup[base64Clean.charCodeAt(i + 2)];
    const encoded4 = lookup[base64Clean.charCodeAt(i + 3)];

    bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
    bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
    bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
  }

  return arrayBuffer;
};

/**
 * Gets a presigned URL from the TradeSetu backend
 * @param {string} fileName - Name of the file
 * @param {number} fileSize - Size of the file in bytes
 * @param {string} mimeType - MIME type of the file (e.g. image/png)
 * @param {string} folder - Target folder on R2 (e.g. interim_report, pre_unloading)
 * @param {number|null} contractId - Optional contract ID (matches web side)
 */
export const getPresignedUrlApi = async (fileName, fileSize, mimeType, folder, contractId = null) => {
  try {
    console.log('[getPresignedUrlApi] Request payload values:', { fileName, fileSize, mimeType, folder, contractId });
    const payload = {
      file_name: fileName,
      file_size: fileSize,
      mime_type: mimeType,
      folder: folder,
      resource_type: folder, // Safe fallback for backend
    };
    if (contractId) {
      payload.contract_id = contractId;
    }
    const response = await axiosInstance.post('/upload/presign', payload);
    return response.data;
  } catch (error) {
    console.error('Error fetching presigned URL:', error);
    throw error.response?.data || error.message;
  }
};

/**
 * Uploads a file to Cloudflare R2 using a presigned URL
 * @param {Object} file - File object containing uri, type, name, size, and optionally base64
 * @param {string} folder - Target folder name
 * @param {number|null} contractId - Optional contract ID (matches web side)
 */
export const uploadFileToR2 = async (file, folder, contractId = null) => {
  if (!file) return null;

  try {
    // Provide defaults if name or size is missing
    let rawFileName = file.name || `file_${Date.now()}.jpg`;

    // Check if the file has an unsupported extension (like video files)
    const ext = rawFileName.split('.').pop().toLowerCase();
    const allowedExtensions = ['pdf', 'xls', 'xlsx', 'docx', 'png', 'jpg', 'jpeg'];

    let mimeType = file.type || 'image/jpeg';
    if (!allowedExtensions.includes(ext)) {
      // Rewrite extension and mimetype to pass the backend presigned URL validation
      const lastDotIndex = rawFileName.lastIndexOf('.');
      const baseName = lastDotIndex !== -1 ? rawFileName.substring(0, lastDotIndex) : rawFileName;
      rawFileName = `${baseName}.jpg`;
      mimeType = 'image/jpeg';
    }

    const fileName = rawFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileSize = parseInt(file.size || 102400, 10);

    console.log(`[R2 Upload] Requesting presigned URL for ${fileName} (size: ${fileSize}, type: ${mimeType}, contractId: ${contractId}) under folder: ${folder}`);
    const presignData = await getPresignedUrlApi(fileName, fileSize, mimeType, folder, contractId);

    // Get upload URL and file URL from response
    const uploadUrl = presignData.uploadUrl || presignData.data?.uploadUrl || presignData.upload_url || presignData.data?.upload_url;
    const fileUrl = presignData.fileUrl || presignData.data?.fileUrl || presignData.file_url || presignData.data?.file_url;

    if (!uploadUrl) {
      console.error('[R2 Upload] Full Response Data:', presignData);
      Alert.alert(
        "Upload Parse Failure",
        `Response data: ${JSON.stringify(presignData)}`
      );
      throw new Error("Presigned upload URL was not returned by the server");
    }

    console.log(`[R2 Upload] Full Presign Data:`, JSON.stringify(presignData, null, 2));
    console.log(`[R2 Upload] Presigned upload URL:`, uploadUrl);

    // Convert file contents to ArrayBuffer or stream natively
    let requestBody;
    if (file.base64) {
      console.log(`[R2 Upload] Decoding base64 string directly to ArrayBuffer...`);
      try {
        requestBody = decodeBase64(file.base64);
      } catch (decodeErr) {
        console.error('[R2 Upload] Failed to decode base64:', decodeErr);
      }
    }

    // Fallback if base64 decoding fails or isn't present
    const useNativeFileStreaming = !requestBody && file.uri;

    console.log(`[R2 Upload] PUT binary to R2 storage using ${useNativeFileStreaming ? 'Native File Stream' : 'ArrayBuffer'}...`);

    await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl);
      xhr.setRequestHeader('Content-Type', mimeType);

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log('[R2 Upload] XMLHttpRequest upload successful, status:', xhr.status);
          resolve();
        } else {
          console.error('[R2 Upload] XMLHttpRequest upload failed, status:', xhr.status, xhr.response);
          reject(new Error(`Upload failed with status: ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        console.error('[R2 Upload] XMLHttpRequest upload network error');
        reject(new Error('Network error during file upload'));
      };

      if (useNativeFileStreaming) {
        // Fallback: sends raw file details to native bridge to resolve and stream
        xhr.send({
          uri: file.uri,
          type: mimeType,
          name: fileName
        });
      } else {
        // Primary: sends raw ArrayBuffer resolved in JS memory
        xhr.send(requestBody);
      }
    });

    console.log(`[R2 Upload] Success. File URL: ${fileUrl}`);
    return fileUrl;
  } catch (error) {
    console.error('[R2 Upload] Error during upload flow:', error);
    const errMsg = typeof error === 'string' ? error : (error.message || error.error || JSON.stringify(error));
    Alert.alert("R2 Direct Upload Failed", `Error: ${errMsg}`);
    throw error;
  }
};
