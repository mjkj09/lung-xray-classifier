import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility to merge Tailwind classes conditionally and safely.
 * Solves conflicts between default props and custom classes.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a float value (0-1) to a percentage string with 1 decimal.
 * Example: 0.952 -> "95.2%"
 */
export const formatConfidence = (value) => {
  return `${(value * 100).toFixed(1)}%`;
};

/**
 * Formats a float value to a percentage string with 2 decimals.
 * Example: 0.1234 -> "12.34%"
 */
export const formatPercentage = (value) => {
  return `${(value * 100).toFixed(2)}%`;
};

/**
 * Validates the selected image file.
 * Checks for:
 * 1. Valid MIME types (JPEG, PNG, JPG)
 * 2. File size limit (10MB)
 * @throws Error if validation fails
 */
export const validateImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG and PNG images are supported.');
  }

  if (file.size > maxSize) {
    throw new Error('File size exceeds 10MB limit.');
  }

  return true;
};