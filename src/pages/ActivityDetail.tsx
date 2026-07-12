import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useActivity, useBikeMetrics, useStats, useHealthCheck } from '../hooks/useApi';
import MetricCard from '../components/MetricCard';
import MetricChart from '../components/MetricChart';
import MetricList from '../components/MetricList';
import { ArrowLeft, Calendar, Clock, MapPin, TrendingUp, TrendingDown, Download, Share2 } from 'lucide-react';
import { formatDate, formatDistance, formatDuration, formatSpeed, formatPower, formatHeartRate, formatCadence, formatAltitude } from '../utils/formatters';
import { ActivityData, BikeMetrics, StatsQueryParams, MetricChartData, FitRecord, Session, Lap } from '../types';

const ActivityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { activity, loading: activityLoading, error: activityError } = useActivity(id);
  const { metrics: bikeMetrics, loading: bikeMetricsLoading } = useBikeMetrics(id);
  const { stats, loading: statsLoading, fetchStats } = useStats();
  const { healthy } = useHealthCheck();
  
  const [viewMode, setViewMode] = useState<'list' | 'graph' | 'both'>('both');
  const [selectedMetric, setSelectedMetric] = useState<string>('power');

  // Fetch stats for this activity
  useEffect(() => {
    if (id) {
      fetchStats({ activity_type: activity?.activity?.activity_type || undefined, metric: selectedMetric });
    }
  }, [id, selectedMetric, activity?.activity?.activity_type, fetchStats]);

  const handleMetricChange = (metric: string): void => {
    setSelectedMetric(metric);
  };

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

  if (activityLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-fit-green border-t-transparent rounded-full mx-auto" />
        <p className="text-gray-600 mt-4">Loading activity details...</p>
      </div>
    );
  }

  if (activityError || !activity) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl text-red-600">⚠️</span>
        </div>
        <h3 className="font-semibold text-red-600 mb-2">Activity Not Found</h3>
        <p className="text-gray-500 text-sm">
          The activity you're looking for doesn't exist or has been deleted.
        </p>
        <Link to="/activities" className="btn btn-primary mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Activities
        </Link>
      </div>
    );
  }

  const activityData: any = activity.activity;
  const sessions: Session[] = activity.sessions || [];
  const laps: Lap[] = activity.laps || [];
  const records: FitRecord[] = activity.records || [];

  // Calculate statistics from records
  const getRecordStats = (metric: string): { min: number; max: number; avg: number; count: number } | null => {
    const values: number[] = records
      .map((r: FitRecord) => r[metric as keyof FitRecord] as number)
      .filter((v: number | null): v is number => v !== null && v !== undefined);
    
    if (values.length === 0) return null;
    
    return {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: values.reduce((a: number, b: number) => a + b, 0) / values.length,
      count: values.length,
    };
  };

  // Prepare chart data from records
  const getChartData = (metric: string): MetricChartData[] => {
    return records
      .filter((r: FitRecord) => r[metric as keyof FitRecord] !== null && r[metric as keyof FitRecord] !== undefined)
      .map((record: FitRecord, index: number) => ({
        timestamp: record.timestamp || undefined,
        [metric]: record[metric as keyof FitRecord] as number,
        index,
      }));
  };

  // Available metrics from records
  const availableMetrics: string[] = Object.keys(records[0] || {})
    .filter((key: string) => key !== 'id' && key !== 'timestamp')
    .filter((key: string) => records.some((r: FitRecord) => r[key as keyof FitRecord] !== null && r[key as keyof FitRecord] !== undefined));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/activities')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {activityData.activity_type || 'Unknown Activity'}
            </h1>
            <p className="text-gray-600 mt-1">
              Activity #{activityData.id}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className="btn btn-secondary text-sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          <button className="btn btn-secondary text-sm">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </button>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Activity Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Date"
            value={activityData.start_time}
            icon={<Calendar className="w-5 h-5 text-white" />}
            metric="date"
          />
          <MetricCard
            title="Duration"
            value={activityData.duration}
            icon={<Clock className="w-5 h-5 text-white" />}
            metric="duration"
          />
          <MetricCard
            title="Distance"
            value={activityData.total_distance}
            icon={<MapPin className="w-5 h-5 text-white" />}
            metric="distance"
          />
          <MetricCard
            title="Sessions"
            value={activityData.num_sessions || sessions.length}
            icon={<TrendingUp className="w-5 h-5 text-white" />}
            metric="count"
          />
        </div>

        {/* Additional stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {activityData.total_ascent !== null && (
            <MetricCard
              title="Ascent"
              value={activityData.total_ascent}
              icon={<TrendingUp className="w-5 h-5 text-white" />}
              metric="altitude"
            />
          )}
          {activityData.total_descent !== null && (
            <MetricCard
              title="Descent"
              value={activityData.total_descent}
              icon={<TrendingDown className="w-5 h-5 text-white" />}
              metric="altitude"
            />
          )}
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">View Mode:</span>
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

          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Metric:</span>
            <select
              value={selectedMetric}
              onChange={(e) => handleMetricChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
            >
              {availableMetrics.map(metric => (
                <option key={metric} value={metric}>
                  {metric.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Metrics Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        {(viewMode === 'graph' || viewMode === 'both') && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} Over Time
            </h3>
            <MetricChart
              data={getChartData(selectedMetric)}
              metric={selectedMetric as any}
              type="line"
              height={300}
            />
          </div>
        )}

        {/* List */}
        {(viewMode === 'list' || viewMode === 'both') && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} Statistics
            </h3>
            <MetricList
              data={records}
              metrics={[selectedMetric]}
              compact
            />
          </div>
        )}
      </div>

      {/* Sessions */}
      {sessions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sessions ({sessions.length})</h3>
          <div className="space-y-4">
            {sessions.map((session: Session) => (
              <div
                key={session.id || session.session_id || ''}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Sport</p>
                    <p className="font-medium text-gray-900">{session.sport || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-medium text-gray-900">{formatDuration(session.total_timer_time)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Distance</p>
                    <p className="font-medium text-gray-900">{formatDistance(session.total_distance)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Avg Speed</p>
                    <p className="font-medium text-gray-900">{formatSpeed(session.avg_speed)}</p>
                  </div>
                </div>
                
                {session.avg_power !== null && (
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Avg Power</p>
                      <p className="font-medium text-gray-900">{formatPower(session.avg_power)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Max Power</p>
                      <p className="font-medium text-gray-900">{formatPower(session.max_power)}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Laps */}
      {laps.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Laps ({laps.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Lap</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Intensity</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Distance</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Duration</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Avg Speed</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Avg Power</th>
                </tr>
              </thead>
              <tbody>
                {laps.map((lap: Lap, index: number) => (
                  <tr key={lap.id || lap.lap_id || index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{index + 1}</td>
                    <td className="py-3 px-4">{lap.intensity || 'N/A'}</td>
                    <td className="text-right py-3 px-4">{formatDistance(lap.total_distance)}</td>
                    <td className="text-right py-3 px-4">{formatDuration(lap.total_timer_time)}</td>
                    <td className="text-right py-3 px-4">{formatSpeed(lap.avg_speed)}</td>
                    <td className="text-right py-3 px-4">{formatPower(lap.avg_power)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bike Metrics */}
      {bikeMetrics && !bikeMetricsLoading && !bikeMetrics.error && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bike-Specific Metrics</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bikeMetrics.power && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Power</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Average</p>
                    <p className="font-bold text-gray-900">{formatPower(bikeMetrics.power.avg_watts)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Max</p>
                    <p className="font-bold text-gray-900">{formatPower(bikeMetrics.power.max_watts)}</p>
                  </div>
                </div>
              </div>
            )}

            {bikeMetrics.cadence && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Cadence</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Average</p>
                    <p className="font-bold text-gray-900">{formatCadence(bikeMetrics.cadence.avg_rpm)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Max</p>
                    <p className="font-bold text-gray-900">{formatCadence(bikeMetrics.cadence.max_rpm)}</p>
                  </div>
                </div>
              </div>
            )}

            {bikeMetrics.speed && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Speed</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Average</p>
                    <p className="font-bold text-gray-900">{formatSpeed(bikeMetrics.speed.avg_mps)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Max</p>
                    <p className="font-bold text-gray-900">{formatSpeed(bikeMetrics.speed.max_mps)}</p>
                  </div>
                </div>
              </div>
            )}

            {bikeMetrics.heart_rate && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Heart Rate</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Average</p>
                    <p className="font-bold text-gray-900">{formatHeartRate(bikeMetrics.heart_rate.avg_bpm)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Max</p>
                    <p className="font-bold text-gray-900">{formatHeartRate(bikeMetrics.heart_rate.max_bpm)}</p>
                  </div>
                </div>
              </div>
            )}

            {bikeMetrics.altitude && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Altitude</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Ascent</p>
                    <p className="font-bold text-gray-900">{formatAltitude(bikeMetrics.altitude.ascent_meters)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">Descent</p>
                    <p className="font-bold text-gray-900">{formatAltitude(bikeMetrics.altitude.descent_meters)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityDetail;
