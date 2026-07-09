import { useState, useEffect } from 'react';

/**
 * Custom hook for managing state with localStorage persistence
 * 
 * @param {string} key - The localStorage key
 * @param {any} initialValue - The initial value
 * @returns {[any, function]} - The stored value and a function to update it
 */
export const useLocalStorage = (key, initialValue) => {
  // State to store our value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Get from local storage by key
      const item = window.localStorage.getItem(key);
      // Parse stored json or return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // If error also return initialValue
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that ...
  // ... persists the new value to localStorage.
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // Save state
      setStoredValue(valueToStore);
      // Save to local storage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      // A more advanced implementation would handle the error case
      console.error('Error saving to localStorage:', error);
    }
  };

  // Add effect to sync with localStorage changes from other tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key) {
        try {
          const newValue = e.newValue ? JSON.parse(e.newValue) : initialValue;
          setStoredValue(newValue);
        } catch (error) {
          console.error('Error parsing localStorage value:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  return [storedValue, setValue];
};

/**
 * Hook for managing widget visibility state
 */
export const useWidgetVisibility = (initialWidgets = {}) => {
  const [widgets, setWidgets] = useLocalStorage('fit-dashboard-widgets', initialWidgets);

  const toggleWidget = (widgetId) => {
    setWidgets(prev => ({
      ...prev,
      [widgetId]: !prev[widgetId]
    }));
  };

  const showWidget = (widgetId) => {
    setWidgets(prev => ({
      ...prev,
      [widgetId]: true
    }));
  };

  const hideWidget = (widgetId) => {
    setWidgets(prev => ({
      ...prev,
      [widgetId]: false
    }));
  };

  const isWidgetVisible = (widgetId) => {
    return widgets[widgetId] !== false;
  };

  const resetWidgets = () => {
    setWidgets(initialWidgets);
  };

  return {
    widgets,
    toggleWidget,
    showWidget,
    hideWidget,
    isWidgetVisible,
    resetWidgets,
  };
};

/**
 * Hook for managing dashboard layout
 */
export const useDashboardLayout = (initialLayout = {}) => {
  const [layout, setLayout] = useLocalStorage('fit-dashboard-layout', initialLayout);

  const updateLayout = (newLayout) => {
    setLayout(newLayout);
  };

  const resetLayout = () => {
    setLayout(initialLayout);
  };

  return {
    layout,
    updateLayout,
    resetLayout,
  };
};

/**
 * Hook for managing filter state
 */
export const useFilters = (initialFilters = {}) => {
  const [filters, setFilters] = useLocalStorage('fit-dashboard-filters', initialFilters);

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateMultipleFilters = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
  };

  return {
    filters,
    updateFilter,
    updateMultipleFilters,
    clearFilters,
  };
};

export default useLocalStorage;
