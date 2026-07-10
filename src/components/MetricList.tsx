import React from 'react';
import { formatMetricValue, getMetricDisplayName, getMetricUnit } from '../utils/formatters';
import { MetricListProps, Record, MetricType } from '../types';

const MetricList: React.FC<MetricListProps> = ({
  data,
  metrics,
  title,
  className = '',
  showHeader = true,
  compact = false,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-8">
          <p className="text-gray-500">No data available</p>
        </div>
      </div>
    );
  }

  // If metrics array is provided, filter data to only show those metrics
  const displayMetrics: string[] = metrics || Object.keys(data[0] || {}).filter(
    (key: string) => key !== 'id' && key !== 'timestamp' && key !== 'name'
  );

  // Calculate statistics for each metric
  const metricStats = displayMetrics.map((metric: string) => {
    const values: number[] = data
      .map((item: any) => item[metric])
      .filter((value: any) => value !== null && value !== undefined) as number[];
    
    if (values.length === 0) return null;
    
    const sorted: number[] = [...values].sort((a: number, b: number) => a - b);
    const sum: number = values.reduce((acc: number, val: number) => acc + val, 0);
    
    return {
      metric,
      count: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      mean: sum / values.length,
      median: sorted[Math.floor(sorted.length / 2)],
      sum,
    };
  }).filter(Boolean) as Array<{
    metric: string;
    count: number;
    min: number;
    max: number;
    mean: number;
    median: number;
    sum: number;
  }>;

  if (metricStats.length === 0) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-8">
          <p className="text-gray-500">No metrics to display</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${className}`}>
      {showHeader && (
        <div className="card-header">
          <h3 className="card-title">{title || 'Metrics'}</h3>
        </div>
      )}
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-600">Metric</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Count</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Min</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Max</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Mean</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Median</th>
            </tr>
          </thead>
          <tbody>
            {metricStats.map((stat: any) => (
              <tr key={stat.metric} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <span className="font-medium text-gray-900">
                    {getMetricDisplayName(stat.metric as MetricType)}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">
                    {getMetricUnit(stat.metric as MetricType)}
                  </span>
                </td>
                <td className="text-right py-3 px-4 text-gray-600">
                  {stat.count}
                </td>
                <td className="text-right py-3 px-4 text-gray-600">
                  {formatMetricValue(stat.metric as MetricType, stat.min)}
                </td>
                <td className="text-right py-3 px-4 text-gray-600">
                  {formatMetricValue(stat.metric as MetricType, stat.max)}
                </td>
                <td className="text-right py-3 px-4 text-gray-600">
                  {formatMetricValue(stat.metric as MetricType, stat.mean)}
                </td>
                <td className="text-right py-3 px-4 text-gray-600">
                  {formatMetricValue(stat.metric as MetricType, stat.median)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!compact && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Showing {data.length} data points
          </p>
        </div>
      )}
    </div>
  );
};

export default MetricList;
