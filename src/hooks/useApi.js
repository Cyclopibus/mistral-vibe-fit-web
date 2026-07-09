import { useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';

/**
 * Custom hook for API data fetching with loading and error states
 */
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fetchData = useCallback(async (apiCall, params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall(params);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    fetchData,
    clear,
  };
};

/**
 * Hook for fetching activities list
 */
export const useActivities = (initialParams = {}) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [params, setParams] = useState(initialParams);

  const fetchActivities = useCallback(async (newParams = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const mergedParams = { ...params, ...newParams };
      const response = await api.getActivities(mergedParams);
      
      setActivities(response.activities || []);
      setTotalCount(response.total_count || 0);
      setParams(mergedParams);
      
      return response;
    } catch (err) {
      setError(err.message || 'Failed to fetch activities');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [params]);

  const refresh = useCallback(() => {
    fetchActivities(params);
  }, [fetchActivities, params]);

  useEffect(() => {
    fetchActivities();
  }, []);

  return {
    activities,
    loading,
    error,
    totalCount,
    params,
    fetchActivities,
    refresh,
  };
};

/**
 * Hook for fetching a single activity
 */
export const useActivity = (activityId) => {
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchActivity = useCallback(async () => {
    if (!activityId) {
      setActivity(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getActivity(activityId);
      setActivity(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch activity');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    if (activityId) {
      fetchActivity();
    }
  }, [activityId, fetchActivity]);

  return {
    activity,
    loading,
    error,
    fetchActivity,
  };
};

/**
 * Hook for fetching statistics
 */
export const useStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getStats(params);
      setStats(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch statistics');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    stats,
    loading,
    error,
    fetchStats,
  };
};

/**
 * Hook for fetching trends
 */
export const useTrends = () => {
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTrends = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getTrends(params);
      setTrends(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch trends');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    trends,
    loading,
    error,
    fetchTrends,
  };
};

/**
 * Hook for fetching bike metrics
 */
export const useBikeMetrics = (activityId) => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBikeMetrics = useCallback(async () => {
    if (!activityId) {
      setMetrics(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getBikeMetrics(activityId);
      setMetrics(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch bike metrics');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    if (activityId) {
      fetchBikeMetrics();
    }
  }, [activityId, fetchBikeMetrics]);

  return {
    metrics,
    loading,
    error,
    fetchBikeMetrics,
  };
};

/**
 * Hook for uploading FIT files
 */
export const useUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const upload = useCallback(async (file) => {
    setUploading(true);
    setError(null);
    setResult(null);
    
    try {
      const data = await api.uploadFitFile(file);
      setResult(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to upload file');
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    uploading,
    error,
    result,
    upload,
    clear,
  };
};

/**
 * Hook for checking API health
 */
export const useHealthCheck = () => {
  const [healthy, setHealthy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.healthCheck();
      setHealthy(data.status === 'healthy');
      return data;
    } catch (err) {
      setError(err.message || 'API is not responding');
      setHealthy(false);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return {
    healthy,
    loading,
    error,
    checkHealth,
  };
};

/**
 * Hook for getting available metrics
 */
export const useAvailableMetrics = (activityId) => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMetrics = useCallback(async () => {
    if (!activityId) {
      setMetrics([]);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getActivityMetrics(activityId);
      setMetrics(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch available metrics');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    if (activityId) {
      fetchMetrics();
    }
  }, [activityId, fetchMetrics]);

  return {
    metrics,
    loading,
    error,
    fetchMetrics,
  };
};

export default {
  useApi,
  useActivities,
  useActivity,
  useStats,
  useTrends,
  useBikeMetrics,
  useUpload,
  useHealthCheck,
  useAvailableMetrics,
};
