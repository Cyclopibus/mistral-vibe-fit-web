import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatMetricValue, getMetricDisplayName, getMetricUnit } from '../utils/formatters';
import { MetricChartProps, MetricChartData, MetricType } from '../types';

const MetricChart: React.FC<MetricChartProps> = ({
  data,
  metric,
  type = 'line',
  title,
  height = 300,
  showLegend = true,
  showGrid = true,
  syncId,
  className = '',
}) => {
  if (!data || data.length === 0) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-12">
          <p className="text-gray-500">No data available</p>
        </div>
      </div>
    );
  }

  const displayName: string = title || getMetricDisplayName(metric as MetricType);
  const unit: string = getMetricUnit(metric as MetricType);

  // Format data for chart
  const chartData: MetricChartData[] = data.map((item, index) => {
    const value = item[metric as string] || item.value;
    return {
      ...item,
      name: item.timestamp || item.time || index.toString(),
      value: typeof value === 'string' ? parseFloat(value) || 0 : (value as number) || 0,
    };
  });

  // Custom tooltip
  const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) return null;
    
    const item = payload[0];
    const value = item.value;
    
    return (
      <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-600">
          {displayName}: {formatMetricValue(metric as MetricType, value)}
        </p>
      </div>
    );
  };

  // Format X-axis tick
  const formatXAxis = (tick: any): string => {
    if (typeof tick === 'string') {
      // If it's a date string, shorten it
      if (tick.includes('T')) {
        return new Date(tick).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      return tick;
    }
    return tick.toString();
  };

  // Format Y-axis tick
  const formatYAxis = (tick: any): string => {
    return formatMetricValue(metric as MetricType, tick);
  };

  // Choose chart type
  const renderChart = (): JSX.Element => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={chartData} syncId={syncId}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.3} />
            <XAxis
              dataKey="name"
              tickFormatter={formatXAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              domain={['dataMin * 0.95', 'dataMax * 1.05'] as any}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            <Bar
              dataKey="value"
              fill="#006400"
              name={displayName}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );

      case 'area':
        return (
          <AreaChart data={chartData} syncId={syncId}>
            <defs>
              <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#006400" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#006400" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.3} />
            <XAxis
              dataKey="name"
              tickFormatter={formatXAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              domain={['dataMin * 0.95', 'dataMax * 1.05'] as any}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            <Area
              type="monotone"
              dataKey="value"
              stroke="#006400"
              strokeWidth={2}
              fill="url(#colorPv)"
              name={displayName}
            />
          </AreaChart>
        );

      case 'line':
      default:
        return (
          <LineChart data={chartData} syncId={syncId}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.3} />
            <XAxis
              dataKey="name"
              tickFormatter={formatXAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              domain={['dataMin * 0.95', 'dataMax * 1.05'] as any}
            />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#006400"
              strokeWidth={2}
              dot={{ r: 4, fill: '#006400' }}
              activeDot={{ r: 6, fill: '#004d00' }}
              name={displayName}
            />
          </LineChart>
        );
    }
  };

  return (
    <div className={`card ${className}`}>
      <div className="card-header">
        <h3 className="card-title">{displayName}</h3>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      <div style={{ height }} className="-mx-6 -mb-6">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricChart;
