import React from 'react';
import { formatMetricValue, getMetricDisplayName, getMetricColor } from '../utils/formatters';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { MetricCardProps, MetricType } from '../types';

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  metric,
  icon,
  change,
  changeType = 'neutral',
  subtitle,
  className = '',
  showIcon = true,
  compact = false,
}) => {
  const colorClasses: Record<string, string> = {
    power: 'from-orange-500 to-orange-600',
    speed: 'from-blue-500 to-blue-600',
    heart_rate: 'from-red-500 to-red-600',
    cadence: 'from-purple-500 to-purple-600',
    altitude: 'from-green-500 to-green-600',
    distance: 'from-teal-500 to-teal-600',
  };

  const changeColorClasses: Record<'positive' | 'negative' | 'neutral', string> = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-gray-500',
  };

  const changeIcon: Record<'positive' | 'negative' | 'neutral', React.ReactNode> = {
    positive: <TrendingUp className="w-4 h-4" />,
    negative: <TrendingDown className="w-4 h-4" />,
    neutral: <Minus className="w-4 h-4" />,
  };

  const color: string = getMetricColor(metric as MetricType) || 'gray';
  const gradient: string = colorClasses[metric as string] || colorClasses.distance;

  return (
    <div className={`card ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {showIcon && (
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
              {icon || (
                <span className="text-white text-xl font-bold">
                  {title?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          )}
          <div>
            <h3 className="text-sm font-medium text-gray-600">
              {title || getMetricDisplayName(metric as MetricType)}
            </h3>
            {subtitle && (
              <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
            )}
          </div>
        </div>
        
        {change !== undefined && (
          <div className={`flex items-center space-x-1 ${changeColorClasses[changeType]}`}>
            {changeIcon[changeType]}
            <span className="text-sm font-medium">{change}%</span>
          </div>
        )}
      </div>

      <div className="flex items-end space-x-2">
        <div className="text-3xl font-bold text-gray-900">
          {formatMetricValue(metric as MetricType, value)}
        </div>
        {metric && !compact && (
          <span className="text-sm text-gray-500 pb-1">
            {metric.replace(/_/g, ' ').toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
