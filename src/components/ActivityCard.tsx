import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowRight, TrendingUp, TrendingDown } from 'lucide-react';
import { formatDate, formatDistance, formatDuration, formatSpeed } from '../utils/formatters';
import { ActivityCardProps, Activity } from '../types';

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, className = '' }) => {
  if (!activity) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-8">
          <p className="text-gray-500">Activity not found</p>
        </div>
      </div>
    );
  }

  // Calculate average speed if we have distance and duration
  const avgSpeed = activity.total_distance && activity.duration
    ? (activity.total_distance / activity.duration) * 3.6
    : null;

  // Determine trend indicator (placeholder - would come from comparison data)
  const getTrend = (): 'up' | 'down' | 'neutral' => {
    // This would be based on comparison with previous activities
    // For now, just return a random trend for demonstration
    const trends: Array<'up' | 'down' | 'neutral'> = ['up', 'down', 'neutral'];
    return trends[Math.floor(Math.random() * trends.length)];
  };

  const trend = getTrend();
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-400';
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null;

  return (
    <div className={`card ${className} hover:shadow-lg transition-shadow duration-200`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-fit-green to-green-600 rounded-xl flex items-center justify-center shadow-lg">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {activity.activity_type || 'Unknown Activity'}
            </h3>
            <p className="text-sm text-gray-500">
              Activity #{activity.id}
            </p>
          </div>
        </div>
        
        <Link
          to={`/activities/${activity.id}`}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="View details"
        >
          <ArrowRight className="w-5 h-5 text-gray-600" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-1">
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="w-4 h-4 mr-2" />
            <span>{formatDate(activity.start_time)}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mr-2" />
            <span>{formatDuration(activity.duration)}</span>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2" />
            <span>{formatDistance(activity.total_distance)}</span>
          </div>
          {avgSpeed && (
            <div className="flex items-center text-sm text-gray-600">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span>{avgSpeed.toFixed(1)} km/h avg</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          {activity.num_sessions && (
            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
              {activity.num_sessions} session{activity.num_sessions > 1 ? 's' : ''}
            </span>
          )}
          {activity.num_laps && (
            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
              {activity.num_laps} lap{activity.num_laps > 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        {TrendIcon && (
          <div className={`flex items-center space-x-1 ${trendColor}`}>
            <TrendIcon className="w-4 h-4" />
            <span className="text-sm font-medium">Performance</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityCard;
