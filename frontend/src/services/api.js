import axios from 'axios';

// Base configuration for the Axios instance
const API_CLIENT = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  timeout: 30000, // 30s timeout for heavier image processing
});

/**
 * Sends an image file to the backend for classification.
 * * @param {File} file - The image file object from the input.
 * @param {string} modelName - The selected model architecture (vgg19, densenet121, efficientnetb0).
 * @returns {Promise<Object>} - The API response data containing predictions.
 * @throws {Error} - Throws an error if the request fails with specific message.
 */
export const classifyImage = async (file, modelName) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await API_CLIENT.post(`/predict?model=${modelName}`, formData);
    return response.data;
  } catch (error) {
    // Extract meaningful error message from backend or fallback to generic
    const message = error.response?.data?.detail || "Network error. Unable to reach the diagnostic server.";
    throw new Error(message);
  }
};