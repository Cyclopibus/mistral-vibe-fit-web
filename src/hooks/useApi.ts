import { useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';
import {
  ActivityData,
  ActivitiesResponse,
  StatsResponse,
  TrendsResponse,
  BikeMetrics,
  UploadResponse,
  HealthCheckResponse,
  StatsQueryParams,
  TrendsQueryParams,
  ActivitiesQueryParams,
  UseApiReturn,
  UseActivitiesReturn,
  UseActivityReturn,
  UseStatsReturn,
  UseTrendsReturn,
  UseBikeMetricsReturn,
  UseUploadReturn,
  UseHealthCheckReturn,
  UseAvailableMetricsReturn,
} from '../types';

/**
 * Custom hook for API data fetching with loading and error states
 */
export const useApi = <T,>(): UseApiReturn<T> => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);

  const fetchData = useCallback(async (apiCall: () => Promise<T>, params: any = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const result: T = await apiCall(params);
      setData(result);
      return result;
    } catch (err: any) {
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
export const useActivities = (initialParams: ActivitiesQueryParams = {}): UseActivitiesReturn => {
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [params, setParams] = useState<ActivitiesQueryParams>(initialParams);

  const fetchActivities = useCallback(async (newParams: ActivitiesQueryParams = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const mergedParams: ActivitiesQueryParams = { ...params, ...newParams };
      const response: ActivitiesResponse = await api.getActivities(mergedParams);
      
      // Transform activities to include full data structure
      const activitiesWithData: ActivityData[] = response.activities.map(act => ({
        activity: act,
        sessions: [],
        laps: [],
        records: []
      }));
      
      setActivities(activitiesWithData);
      setTotalCount(response.total_count || 0);
      setParams(mergedParams);
      
      return response;
    } catch (err: any) {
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
export const useActivity = (activityId: string | undefined): UseActivityReturn => {
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActivity = useCallback(async () => {
    if (!activityId) {
      setActivity(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data: ActivityData = await api.getActivity(parseInt(activityId));
      setActivity(data);
      return data;
    } catch (err: any) {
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
export const useStats = (): UseStatsReturn => {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (params: StatsQueryParams = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data: StatsResponse = await api.getStats(params);
      setStats(data);
      return data;
    } catch (err: any) {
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
export const useTrends = (): UseTrendsReturn => {
  const [trends, setTrends] = useState<TrendsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = useCallback(async (params: TrendsQueryParams = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data: TrendsResponse = await api.getTrends(params);
      setTrends(data);
      return data;
    } catch (err: any) {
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
export const useBikeMetrics = (activityId: string | undefined): UseBikeMetricsReturn => {
  const [metrics, setMetrics] = useState<BikeMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBikeMetrics = useCallback(async () => {
    if (!activityId) {
      setMetrics(null);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data: BikeMetrics = await api.getBikeMetrics(parseInt(activityId));
      setMetrics(data);
      return data;
    } catch (err: any) {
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
export const useUpload = (): UseUploadReturn => {
  const [uploading, setUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResponse | null>(null);

  const upload = useCallback(async (file: File) => {
    setUploading(true);
    setError(null);
    setResult(null);
    
    try {
      const data: UploadResponse = await api.uploadFitFile(file);
      setResult(data);
      return data;
    } catch (err: any) {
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
export const useHealthCheck = (): UseHealthCheckReturn => {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data: HealthCheckResponse = await api.healthCheck();
      setHealthy(data.status === 'healthy');
      return data;
    } catch (err: any) {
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
export const useAvailableMetrics = (activityId: string | undefined): any => {
  const [metrics, setMetrics] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    if (!activityId) {
      setMetrics([]);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data: string[] = await api.getActivityMetrics(parseInt(activityId));
      setMetrics(data);
      return data;
    } catch (err: any) {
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
