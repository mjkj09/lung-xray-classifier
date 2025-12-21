import { useState } from 'react';
import { classifyImage } from '../services/api';
import { validateImageFile } from '../utils/helpers';

/**
 * Custom Hook: useImageClassification
 * Handles the logic for:
 * 1. Managing file selection state
 * 2. Managing UI state (loading, error, preview)
 * 3. Communicating with the API service
 */
export const useImageClassification = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [model, setModel] = useState('vgg');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Updates state when user selects a file.
   * Creates a local URL for the preview image.
   */
  const handleFileChange = (selectedFile) => {
    if (selectedFile) {
      try {
        // Validate file type and size before processing
        validateImageFile(selectedFile);

        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
        setResult(null); // Clear previous results on new file
        setError(null);  // Clear previous errors
      } catch (err) {
        // Handle validation errors (invalid type or size)
        setError(err.message);
        setFile(null);
        setPreview(null);
      }
    }
  };

  /**
   * Submits the current file and model to the API.
   */
  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const data = await classifyImage(file, model);
      setResult(data);
    } catch (err) {
      console.error("Prediction Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Utility to reset the entire state (optional use).
   */
  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return {
    file,
    preview,
    model,
    setModel,
    result,
    loading,
    error,
    handleFileChange,
    handleSubmit,
    reset
  };
};