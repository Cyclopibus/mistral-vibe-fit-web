import axios from 'axios';

// API base URL - can be configured via environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging and error handling
api.interceptors.request.use(
  (config) => {
    // Can add auth token here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      let errorMessage = data.detail || data.error || 'An error occurred';
      
      // Handle specific error cases
      if (status === 404) {
        errorMessage = 'Resource not found';
      } else if (status === 400) {
        errorMessage = data.detail || 'Bad request';
      } else if (status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      return Promise.reject(new Error(errorMessage));
    } else if (error.request) {
      // Request was made but no response received
      return Promise.reject(new Error('Network error. Please check your connection.'));
    } else {
      // Something else went wrong
      return Promise.reject(new Error(error.message));
    }
  }
);

// Health check
export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

// Get API info
export const getApiInfo = async () => {
  const response = await api.get('/');
  return response.data;
};

// Upload FIT file
export const uploadFitFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

// Get list of activities
export const getActivities = async (params = {}) => {
  const response = await api.get('/activities', { params });
  return response.data;
};

// Get single activity details
export const getActivity = async (activityId) => {
  const response = await api.get(`/activities/${activityId}`);
  return response.data;
};

// Get statistics
export const getStats = async (params = {}) => {
  const response = await api.get('/stats', { params });
  return response.data;
};

// Compare activities
export const compareActivities = async (activityIds) => {
  const response = await api.get(`/compare?activity_ids=${activityIds.join(',')}`);
  return response.data;
};

// Export activity
export const exportActivity = async (activityId, format = 'csv') => {
  const response = await api.get(`/export/${activityId}?format=${format}`, {
    responseType: 'blob',
  });
  return response;
};

// Get plot image
export const getPlot = async (activityId, metric = 'power', width = 800, height = 600) => {
  const response = await api.get(`/plot/${activityId}?metric=${metric}&width=${width}&height=${height}`, {
    responseType: 'blob',
  });
  return response;
};

// Get bike-specific metrics
export const getBikeMetrics = async (activityId) => {
  const response = await api.get(`/bike-metrics/${activityId}`);
  return response.data;
};

// Get time series trends
export const getTrends = async (params = {}) => {
  const response = await api.get('/trends', { params });
  return response.data;
};

// Delete activity
export const deleteActivity = async (activityId) => {
  // Note: The backend doesn't have a delete endpoint yet, but we can add it
  // For now, this is a placeholder
  try {
    const response = await api.delete(`/activities/${activityId}`);
    return response.data;
  } catch (error) {
    // If endpoint doesn't exist, return false
    return false;
  }
};

// Get available metrics from an activity
export const getActivityMetrics = async (activityId) => {
  const activity = await getActivity(activityId);
  if (!activity || !activity.records || activity.records.length === 0) {
    return [];
  }
  
  // Extract all available metrics from the first record
  const firstRecord = activity.records[0];
  const metrics = Object.keys(firstRecord).filter(
    key => key !== 'id' && key !== 'timestamp' && firstRecord[key] !== null
  );
  
  return metrics;
};

// Get all unique activity types
export const getActivityTypes = async () => {
  const response = await api.get('/activities?limit=1000');
  const activities = response.data.activities || [];
  
  const types = new Set();
  activities.forEach(activity => {
    if (activity.activity_type) {
      types.add(activity.activity_type);
    }
  });
  
  return Array.from(types);
};

// Get date range for activities
export const getDateRange = async () => {
  const response = await api.get('/activities?limit=1000');
  const activities = response.data.activities || [];
  
  if (activities.length === 0) {
    return { min: null, max: null };
  }
  
  const dates = activities
    .map(a => a.start_time)
    .filter(d => d)
    .map(d => new Date(d));
  
  if (dates.length === 0) {
    return { min: null, max: null };
  }
  
  const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
  
  return {
    min: minDate.toISOString().split('T')[0],
    max: maxDate.toISOString().split('T')[0],
  };
};

export default api;
