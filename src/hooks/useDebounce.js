import { useState, useEffect } from 'react';

/**
 * UNIT III: CUSTOM HOOK & EFFECT CLEANUP
 * useDebounce delays updating debounced value until after delay period has elapsed.
 * Demonstrates: useEffect, setTimeout, and the cleanup function to prevent memory leaks and redundant renders.
 *
 * @param {any} value - The input value to debounce
 * @param {number} delay - Delay in milliseconds (default 300ms)
 * @returns {any} debouncedValue
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set up timer to update debouncedValue after delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup function: clears timer if value or delay changes before timeout fires
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Re-run effect only when value or delay changes

  return debouncedValue;
}

export default useDebounce;
