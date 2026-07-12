import { useState, useEffect } from 'react';
import { WidgetVisibility, Filters, UseLocalStorageReturn, UseWidgetVisibilityReturn, UseDashboardLayoutReturn, UseFiltersReturn } from '../types';

/**
 * Custom hook for managing state with localStorage persistence
 * 
 * @param key - The localStorage key
 * @param initialValue - The initial value
 * @returns The stored value and a function to update it
 */
export const useLocalStorage = <T,>(key: string, initialValue: T): UseLocalStorageReturn<T> => {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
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
  const setValue = (value: T | ((val: T) => T)): void => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore: T = value instanceof Function ? value(storedValue) : value;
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
    const handleStorageChange = (e: StorageEvent): void => {
      if (e.key === key) {
        try {
          const newValue: T = e.newValue ? JSON.parse(e.newValue) : initialValue;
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
export const useWidgetVisibility = (initialWidgets: WidgetVisibility = {}): UseWidgetVisibilityReturn => {
  const [widgets, setWidgets] = useLocalStorage<WidgetVisibility>('fit-dashboard-widgets', initialWidgets);

  const toggleWidget = (widgetId: string): void => {
    setWidgets((prev: WidgetVisibility) => ({
      ...prev,
      [widgetId]: !prev[widgetId]
    }));
  };

  const showWidget = (widgetId: string): void => {
    setWidgets((prev: WidgetVisibility) => ({
      ...prev,
      [widgetId]: true
    }));
  };

  const hideWidget = (widgetId: string): void => {
    setWidgets((prev: WidgetVisibility) => ({
      ...prev,
      [widgetId]: false
    }));
  };

  const isWidgetVisible = (widgetId: string): boolean => {
    return widgets[widgetId] !== false;
  };

  const resetWidgets = (): void => {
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
export const useDashboardLayout = (initialLayout: any = {}): UseDashboardLayoutReturn => {
  const [layout, setLayout] = useLocalStorage<any>('fit-dashboard-layout', initialLayout);

  const updateLayout = (newLayout: any): void => {
    setLayout(newLayout);
  };

  const resetLayout = (): void => {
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
export const useFilters = (initialFilters: Filters = {}): UseFiltersReturn => {
  const [filters, setFilters] = useLocalStorage<Filters>('fit-dashboard-filters', initialFilters);

  const updateFilter = (key: string, value: any): void => {
    setFilters((prev: Filters) => ({
      ...prev,
      [key]: value
    }));
  };

  const updateMultipleFilters = (newFilters: Partial<Filters>): void => {
    setFilters((prev: Filters) => ({
      ...prev,
      ...newFilters
    }));
  };

  const clearFilters = (): void => {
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
