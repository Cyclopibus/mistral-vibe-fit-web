import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import {
  HealthCheckResponse,
  ApiInfoResponse,
  UploadResponse,
  ActivitiesResponse,
  ActivityData,
  Activity,
  FitRecord,
  StatsResponse,
  StatsQueryParams,
  TrendsResponse,
  TrendsQueryParams,
  BikeMetrics,
  ActivitiesQueryParams,
} from '../types';

// API base URL - can be configured via environment variable
const API_BASE_URL: string = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance with base configuration
const api: AxiosInstance = axios.create({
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
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      let errorMessage: string = (data as any)?.detail || (data as any)?.error || 'An error occurred';
      
      // Handle specific error cases
      if (status === 404) {
        errorMessage = 'Resource not found';
      } else if (status === 400) {
        errorMessage = (data as any)?.detail || 'Bad request';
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
export const healthCheck = async (): Promise<HealthCheckResponse> => {
  const response: AxiosResponse<HealthCheckResponse> = await api.get('/health');
  return response.data;
};

// Get API info
export const getApiInfo = async (): Promise<ApiInfoResponse> => {
  const response: AxiosResponse<ApiInfoResponse> = await api.get('/');
  return response.data;
};

// Upload FIT file
export const uploadFitFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response: AxiosResponse<UploadResponse> = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

// Get list of activities
export const getActivities = async (params: ActivitiesQueryParams = {}): Promise<ActivitiesResponse> => {
  const response: AxiosResponse<ActivitiesResponse> = await api.get('/activities', { params });
  return response.data;
};

// Get single activity details
export const getActivity = async (activityId: number): Promise<ActivityData> => {
  const response: AxiosResponse<ActivityData> = await api.get(`/activities/${activityId}`);
  return response.data;
};

// Get statistics
export const getStats = async (params: StatsQueryParams = {}): Promise<StatsResponse> => {
  const response: AxiosResponse<StatsResponse> = await api.get('/stats', { params });
  return response.data;
};

// Compare activities
export const compareActivities = async (activityIds: number[]): Promise<any> => {
  const response: AxiosResponse<any> = await api.get(`/compare?activity_ids=${activityIds.join(',')}`);
  return response.data;
};

// Export activity
export const exportActivity = async (activityId: number, format: 'csv' | 'json' = 'csv'): Promise<AxiosResponse> => {
  const response: AxiosResponse = await api.get(`/export/${activityId}?format=${format}`, {
    responseType: 'blob',
  });
  return response;
};

// Get plot image
export const getPlot = async (
  activityId: number,
  metric: string = 'power',
  width: number = 800,
  height: number = 600
): Promise<AxiosResponse> => {
  const response: AxiosResponse = await api.get(
    `/plot/${activityId}?metric=${metric}&width=${width}&height=${height}`,
    {
      responseType: 'blob',
    }
  );
  return response;
};

// Get bike-specific metrics
export const getBikeMetrics = async (activityId: number): Promise<BikeMetrics> => {
  const response: AxiosResponse<BikeMetrics> = await api.get(`/bike-metrics/${activityId}`);
  return response.data;
};

// Get time series trends
export const getTrends = async (params: TrendsQueryParams = {}): Promise<TrendsResponse> => {
  const response: AxiosResponse<TrendsResponse> = await api.get('/trends', { params });
  return response.data;
};

// Delete activity
export const deleteActivity = async (activityId: number): Promise<boolean> => {
  // Note: The backend doesn't have a delete endpoint yet, but we can add it
  // For now, this is a placeholder
  try {
    const response: AxiosResponse = await api.delete(`/activities/${activityId}`);
    return true;
  } catch (error) {
    // If endpoint doesn't exist, return false
    return false;
  }
};

// Get available metrics from an activity
export const getActivityMetrics = async (activityId: number): Promise<string[]> => {
  const activity: ActivityData = await getActivity(activityId);
  if (!activity || !activity.records || activity.records.length === 0) {
    return [];
  }
  
  // Extract all available metrics from the first record
  const firstRecord = activity.records[0];
  const metrics: string[] = Object.keys(firstRecord).filter(
    (key: string) => key !== 'id' && key !== 'timestamp' && (firstRecord as globalThis.Record<string, any>)[key] !== null
  );
  
  return metrics;
};

// Get all unique activity types
export const getActivityTypes = async (): Promise<string[]> => {
  const response: AxiosResponse<ActivitiesResponse> = await api.get('/activities?limit=1000');
  const activities: Activity[] = response.data.activities || [];
  
  const types: Set<string> = new Set();
  activities.forEach((activity: Activity) => {
    if (activity.activity_type) {
      types.add(activity.activity_type);
    }
  });
  
  return Array.from(types);
};

// Get date range for activities
export const getDateRange = async (): Promise<{ min: string | null; max: string | null }> => {
  const response: AxiosResponse<ActivitiesResponse> = await api.get('/activities?limit=1000');
  const activities: Activity[] = response.data.activities || [];
  
  if (activities.length === 0) {
    return { min: null, max: null };
  }
  
  const dates: Date[] = activities
    .map((a: Activity) => a.start_time)
    .filter((d: string | null): d is string => d !== null)
    .map((d: string) => new Date(d));
  
  if (dates.length === 0) {
    return { min: null, max: null };
  }
  
  const minDate: Date = new Date(Math.min(...dates.map((d: Date) => d.getTime())));
  const maxDate: Date = new Date(Math.max(...dates.map((d: Date) => d.getTime())));
  
  return {
    min: minDate.toISOString().split('T')[0],
    max: maxDate.toISOString().split('T')[0],
  };
};

export default api;
