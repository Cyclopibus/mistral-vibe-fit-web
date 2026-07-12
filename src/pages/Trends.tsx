import React, { useState, useEffect } from 'react';
import { useTrends, useHealthCheck } from '../hooks/useApi';
import { useLocalStorage } from '../hooks/useLocalStorage';
import MetricChart from '../components/MetricChart';
import FilterBar from '../components/FilterBar';
import { TrendingUp, TrendingDown, Calendar, Activity, Clock } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import { TrendsResponse, Filters, MetricChartData, TrendDataPoint } from '../types';

const Trends: React.FC = () => {
  const { trends, loading, error, fetchTrends } = useTrends();
  const { healthy } = useHealthCheck();
  
  const [filters, setFilters] = useState<Filters>({
    startDate: '',
    endDate: '',
    activityType: '',
    metric: 'power',
    timeWindow: 'daily',
  });

  const [selectedMetrics, setSelectedMetrics] = useLocalStorage<string[]>
    ('trends-selected-metrics',
    ['power', 'speed', 'heart_rate']
  );

  // Available metrics
  const availableMetrics: Array<{ id: string; name: string; color: string }> = [
    { id: 'power', name: 'Power', color: '#006400' },
    { id: 'speed', name: 'Speed', color: '#3b82f6' },
    { id: 'heart_rate', name: 'Heart Rate', color: '#ef4444' },
    { id: 'cadence', name: 'Cadence', color: '#8b5cf6' },
    { id: 'altitude', name: 'Altitude', color: '#10b981' },
    { id: 'distance', name: 'Distance', color: '#06b6d4' },
  ];

  // Available time windows
  const timeWindows: Array<{ id: string; name: string }> = [
    { id: 'daily', name: 'Daily' },
    { id: 'weekly', name: 'Weekly' },
    { id: 'monthly', name: 'Monthly' },
  ];

  // Fetch trends when filters change
  useEffect(() => {
    fetchTrends({
      start_date: filters.startDate,
      end_date: filters.endDate,
      activity_type: filters.activityType,
      metric: filters.metric,
      time_window: filters.timeWindow as 'daily' | 'weekly' | 'monthly',
    });
  }, [filters, fetchTrends]);

  const handleFilterChange = (newFilters: Filters): void => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
  };

  const toggleMetric = (metricId: string): void => {
    setSelectedMetrics(prev => {
      if (prev.includes(metricId)) {
        return prev.filter(m => m !== metricId);
      }
      return [...prev, metricId];
    });
  };

  const handleTimeWindowChange = (window: string): void => {
    setFilters(prev => ({
      ...prev,
      timeWindow: window,
    }));
  };

  // Format trends data for chart
  const formatTrendsData = (): MetricChartData[] => {
    if (!trends || !trends.data) return [];
    
    return Object.entries(trends.data).map(([date, data]: [string, TrendDataPoint]) => ({
      date,
      ...data,
    }));
  };

  // Get trend direction
  const getTrendDirection = (data: MetricChartData[]): 'up' | 'down' | 'neutral' => {
    if (!data || data.length < 2) return 'neutral';
    
    const first: number = Number((data[0] as any).mean) || (data[0]?.value || 0);
    const last: number = Number((data[data.length - 1] as any).mean) || (data[data.length - 1]?.value || 0);
    
    if (last > first * 1.05) return 'up';
    if (last < first * 0.95) return 'down';
    return 'neutral';
  };

  const trendData: MetricChartData[] = formatTrendsData();
  const trendDirection: 'up' | 'down' | 'neutral' = getTrendDirection(trendData);

  if (!healthy) {
    return (
      <div className="space-y-4">
        <div className="bg-yellow-100 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            Unable to connect to the API. Please ensure the backend is running.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Trends</h1>
          <p className="text-gray-600 mt-1">
            Analyze your performance over time
          </p>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        onFilterChange={handleFilterChange}
        availableActivityTypes={[]}
      />

      {/* Metric Selection */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Metrics</h3>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {availableMetrics.map(metric => (
            <button
              key={metric.id}
              onClick={() => toggleMetric(metric.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedMetrics.includes(metric.id)
                  ? 'bg-fit-green text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {metric.name}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Time Window:</span>
          <div className="flex items-center space-x-2">
            {timeWindows.map(window => (
              <button
                key={window.id}
                onClick={() => handleTimeWindowChange(window.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filters.timeWindow === window.id
                    ? 'bg-fit-green text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {window.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-fit-green border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-600 mt-4">Loading trends...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-100 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Trends Overview */}
      {trends && trends.data && Object.keys(trends.data).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {filters.metric?.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} Trend
          </h3>
          
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Period:</span>
              <span className="font-medium text-gray-900">
                {filters.startDate ? formatDate(filters.startDate) : 'All time'} - 
                {filters.endDate ? formatDate(filters.endDate) : 'Today'}
              </span>
            </div>
            
            <div className={`flex items-center space-x-2 ${
              trendDirection === 'up' ? 'text-green-600' : 
              trendDirection === 'down' ? 'text-red-600' : 'text-gray-500'
            }`}>
              {trendDirection === 'up' && <TrendingUp className="w-5 h-5" />}
              {trendDirection === 'down' && <TrendingDown className="w-5 h-5" />}
              <span className="font-medium">
                {trendDirection === 'up' ? 'Improving' : 
                 trendDirection === 'down' ? 'Declining' : 'Stable'}
              </span>
            </div>
          </div>

          {/* Main Trend Chart */}
          <div className="mb-6">
            <MetricChart
              data={trendData}
              metric={filters.metric as any}
              type="area"
              height={300}
            />
          </div>

          {/* Trend Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Average</p>
              <p className="text-2xl font-bold text-gray-900">
                {trendData.length > 0 
                  ? (trendData.reduce((sum: number, d: any) => sum + (d.mean || 0), 0) / trendData.length).toFixed(2)
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Highest</p>
              <p className="text-2xl font-bold text-gray-900">
                {trendData.length > 0 
                  ? Math.max(...trendData.map((d: any) => d.max || 0))
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Lowest</p>
              <p className="text-2xl font-bold text-gray-900">
                {trendData.length > 0 
                  ? Math.min(...trendData.map((d: any) => d.min || 0))
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Multi-metric comparison */}
      {selectedMetrics.length > 1 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Multi-Metric Comparison
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {selectedMetrics.map(metric => (
              <div key={metric} className="space-y-2">
                <h4 className="font-medium text-gray-700">
                  {metric.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <MetricChart
                    data={formatTrendsData()}
                    metric={metric as any}
                    type="line"
                    height={200}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && (!trends || !trends.data || Object.keys(trends.data).length === 0) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No trend data available</h3>
          <p className="text-gray-500 text-sm">
            Upload more activities to see trends over time
          </p>
        </div>
      )}
    </div>
  );
};

export default Trends;
