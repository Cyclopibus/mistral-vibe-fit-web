import React, { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useActivities, useStats, useHealthCheck } from '../hooks/useApi';
import MetricCard from '../components/MetricCard';
import MetricChart from '../components/MetricChart';
import MetricList from '../components/MetricList';
import FilterBar from '../components/FilterBar';
import WidgetContainer from '../components/WidgetContainer';
import { Zap, Gauge, Heart, RotateCw, Mountain, Clock, Settings, Activity as ActivityIcon } from 'lucide-react';
import { formatDistance, formatDuration, formatSpeed, formatPower } from '../utils/formatters';
import { WidgetVisibility, Activity, MetricChartData, Filters } from '../types';

const Dashboard: React.FC = () => {
  const { activities, loading: activitiesLoading, fetchActivities } = useActivities();
  const { stats, loading: statsLoading, fetchStats } = useStats();
  const { healthy } = useHealthCheck();
  
  const [filters, setFilters] = useState<Filters>({
    startDate: '',
    endDate: '',
    activityType: '',
    metric: 'power',
  });
  
  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'graph' | 'both'>('both');
  
  // Widget visibility state
  const [widgets, setWidgets] = useLocalStorage<WidgetVisibility>('dashboard-widgets', {
    summary: true,
    power: true,
    speed: true,
    heartRate: true,
    cadence: true,
    altitude: true,
    recentActivities: true,
  });

  const toggleWidget = (widgetId: string): void => {
    setWidgets(prev => ({
      ...prev,
      [widgetId]: !prev[widgetId]
    }));
  };

  // Fetch data when filters change
  useEffect(() => {
    fetchActivities({
      start_date: filters.startDate,
      end_date: filters.endDate,
      activity_type: filters.activityType,
      limit: 10,
    });
    
    fetchStats({
      start_date: filters.startDate,
      end_date: filters.endDate,
      activity_type: filters.activityType,
      metric: filters.metric,
    });
  }, [filters, fetchActivities, fetchStats]);

  // Calculate summary statistics
  const getSummaryStats = (): {
    totalActivities: number;
    totalDistance: number;
    totalDuration: number;
    avgPower: number;
  } => {
    if (activitiesLoading || activities.length === 0) {
      return {
        totalActivities: 0,
        totalDistance: 0,
        totalDuration: 0,
        avgPower: 0,
      };
    }

    const totalDistance: number = activities.reduce((sum: number, a: any) => sum + (a.activity.total_distance || 0), 0);
    const totalDuration: number = activities.reduce((sum: number, a: any) => sum + (a.activity.duration || 0), 0);
    
    return {
      totalActivities: activities.length,
      totalDistance,
      totalDuration,
      avgPower: stats?.statistics?.mean || 0,
    };
  };

  const summary = getSummaryStats();

  // Prepare chart data from activities
  const getChartData = (metric: string): MetricChartData[] => {
    if (!activities || activities.length === 0) return [];
    
    return activities.map((activity: any) => ({
      timestamp: activity.activity.start_time,
      [metric]: activity.activity[metric] || 0,
      name: new Date(activity.activity.start_time || '').toLocaleDateString(),
    }));
  };

  // Get recent activities for the list
  const recentActivities: any[] = activities.slice(0, 5);

  const handleFilterChange = (newFilters: Filters): void => {
    setFilters(newFilters);
  };

  // Get available activity types
  const activityTypes: string[] = Array.from(new Set(activities.map((a: any) => a.activity.activity_type).filter(Boolean))) as string[];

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Overview of your FIT metrics and activities
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'list' 
                ? 'bg-fit-green text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            List
          </button>
          <button
            onClick={() => setViewMode('graph')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'graph' 
                ? 'bg-fit-green text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Graph
          </button>
          <button
            onClick={() => setViewMode('both')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'both' 
                ? 'bg-fit-green text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Both
          </button>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        onFilterChange={handleFilterChange}
        availableActivityTypes={activityTypes}
      />

      {/* Loading state */}
      {(activitiesLoading || statsLoading) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-fit-green border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-600 mt-4">Loading data...</p>
        </div>
      )}

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Summary Cards */}
        {widgets.summary && (
          <>
            <MetricCard
              title="Total Activities"
              value={summary.totalActivities}
              icon={<ActivityIcon className="w-5 h-5 text-white" />}
              change={0}
              changeType="neutral"
            />
            <MetricCard
              title="Total Distance"
              value={summary.totalDistance}
              icon={<Mountain className="w-5 h-5 text-white" />}
              metric="distance"
            />
            <MetricCard
              title="Total Duration"
              value={summary.totalDuration}
              icon={<Clock className="w-5 h-5 text-white" />}
              metric="duration"
            />
          </>
        )}

        {/* Power Metrics */}
        {widgets.power && (
          <WidgetContainer
            title="Power"
            widgetId="power"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.power}
          >
            {viewMode === 'graph' || viewMode === 'both' ? (
              <MetricChart
                data={getChartData('avg_power')}
                metric="power"
                type="area"
                height={200}
              />
            ) : null}
            
            {viewMode === 'list' || viewMode === 'both' ? (
              <div className="mt-4">
                <MetricList
                  data={recentActivities}
                  metrics={['avg_power', 'max_power']}
                  title="Power Statistics"
                  compact
                />
              </div>
            ) : null}
          </WidgetContainer>
        )}

        {/* Speed Metrics */}
        {widgets.speed && (
          <WidgetContainer
            title="Speed"
            widgetId="speed"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.speed}
          >
            {viewMode === 'graph' || viewMode === 'both' ? (
              <MetricChart
                data={getChartData('avg_speed')}
                metric="speed"
                type="line"
                height={200}
              />
            ) : null}
            
            {viewMode === 'list' || viewMode === 'both' ? (
              <div className="mt-4">
                <MetricList
                  data={recentActivities}
                  metrics={['avg_speed', 'max_speed']}
                  title="Speed Statistics"
                  compact
                />
              </div>
            ) : null}
          </WidgetContainer>
        )}

        {/* Heart Rate Metrics */}
        {widgets.heartRate && (
          <WidgetContainer
            title="Heart Rate"
            widgetId="heartRate"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.heartRate}
          >
            {viewMode === 'graph' || viewMode === 'both' ? (
              <MetricChart
                data={getChartData('avg_heart_rate')}
                metric="heart_rate"
                type="line"
                height={200}
              />
            ) : null}
            
            {viewMode === 'list' || viewMode === 'both' ? (
              <div className="mt-4">
                <MetricList
                  data={recentActivities}
                  metrics={['avg_heart_rate', 'max_heart_rate']}
                  title="Heart Rate Statistics"
                  compact
                />
              </div>
            ) : null}
          </WidgetContainer>
        )}

        {/* Cadence Metrics */}
        {widgets.cadence && (
          <WidgetContainer
            title="Cadence"
            widgetId="cadence"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.cadence}
          >
            {viewMode === 'graph' || viewMode === 'both' ? (
              <MetricChart
                data={getChartData('avg_cadence')}
                metric="cadence"
                type="bar"
                height={200}
              />
            ) : null}
            
            {viewMode === 'list' || viewMode === 'both' ? (
              <div className="mt-4">
                <MetricList
                  data={recentActivities}
                  metrics={['avg_cadence', 'max_cadence']}
                  title="Cadence Statistics"
                  compact
                />
              </div>
            ) : null}
          </WidgetContainer>
        )}

        {/* Altitude Metrics */}
        {widgets.altitude && (
          <WidgetContainer
            title="Altitude"
            widgetId="altitude"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.altitude}
          >
            {viewMode === 'graph' || viewMode === 'both' ? (
              <MetricChart
                data={getChartData('total_ascent')}
                metric="altitude"
                type="area"
                height={200}
              />
            ) : null}
            
            {viewMode === 'list' || viewMode === 'both' ? (
              <div className="mt-4">
                <MetricList
                  data={recentActivities}
                  metrics={['total_ascent', 'total_descent']}
                  title="Elevation Statistics"
                  compact
                />
              </div>
            ) : null}
          </WidgetContainer>
        )}

        {/* Recent Activities */}
        {widgets.recentActivities && (
          <WidgetContainer
            title="Recent Activities"
            widgetId="recentActivities"
            onToggleVisibility={toggleWidget}
            isVisible={widgets.recentActivities}
            className="md:col-span-2 lg:col-span-3"
          >
            {recentActivities.length > 0 ? (
              <div className="space-y-4">
                {recentActivities.map((activity: any) => (
                  <div
                    key={activity.activity.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {activity.activity.activity_type || 'Unknown Activity'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {new Date(activity.activity.start_time || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatDistance(activity.activity.total_distance)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDuration(activity.activity.duration)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No recent activities</p>
              </div>
            )}
          </WidgetContainer>
        )}
      </div>

      {/* Empty state */}
      {!activitiesLoading && activities.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No activities found</h3>
          <p className="text-gray-500 text-sm">
            Upload your first FIT file to start tracking your metrics
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
