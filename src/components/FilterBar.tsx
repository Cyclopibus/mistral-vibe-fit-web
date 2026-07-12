import React, { useState, useEffect } from 'react';
import { Calendar, Activity, Clock, X, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { FilterBarProps, Filters, DateRange } from '../types';

const FilterBar: React.FC<FilterBarProps> = ({
  onFilterChange,
  availableActivityTypes = [],
  dateRange = null,
  className = '',
}) => {
  const [filters, setFilters] = useState<Filters>({
    startDate: '',
    endDate: '',
    activityType: '',
    metric: '',
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Sync with external date range
  useEffect(() => {
    if (dateRange) {
      setFilters(prev => ({
        ...prev,
        startDate: dateRange.min || '',
        endDate: dateRange.max || '',
      }));
    }
  }, [dateRange]);

  const handleFilterChange = (key: string, value: string): void => {
    const newFilters: Filters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Call the onFilterChange callback with debounce
    const timer = setTimeout(() => {
      onFilterChange(newFilters);
    }, 300);
    
    // Cleanup timer - but don't return it from this function
    clearTimeout(timer);
  };

  const clearFilters = (): void => {
    const clearedFilters: Filters = {
      startDate: '',
      endDate: '',
      activityType: '',
      metric: '',
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const hasActiveFilters: boolean = Object.values(filters).some(
    (value: string | undefined) => value !== '' && value !== null && value !== undefined
  );

  // Format date for display
  const formatDateDisplay = (dateString: string): string => {
    if (!dateString) return 'Select date';
    try {
      const date = parseISO(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <div className={`filter-bar bg-white rounded-xl shadow-sm border border-gray-200 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Filters</h3>
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {isExpanded && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Date Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                Date Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
                  placeholder="Start date"
                />
                <input
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
                  placeholder="End date"
                />
              </div>
            </div>

            {/* Activity Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <Activity className="w-4 h-4 mr-2" />
                Activity Type
              </label>
              <select
                value={filters.activityType || ''}
                onChange={(e) => handleFilterChange('activityType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
              >
                <option value="">All Types</option>
                {availableActivityTypes.map((type: string) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Metric Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Metric
              </label>
              <select
                value={filters.metric || ''}
                onChange={(e) => handleFilterChange('metric', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
              >
                <option value="">All Metrics</option>
                <option value="power">Power</option>
                <option value="speed">Speed</option>
                <option value="heart_rate">Heart Rate</option>
                <option value="cadence">Cadence</option>
                <option value="altitude">Altitude</option>
                <option value="distance">Distance</option>
              </select>
            </div>

            {/* Empty cell for layout */}
            <div />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              {hasActiveFilters ? (
                <span className="flex items-center">
                  <span className="w-2 h-2 bg-fit-green rounded-full mr-2" />
                  Filters active
                </span>
              ) : (
                'No filters applied'
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="btn btn-secondary text-sm"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {!isExpanded && hasActiveFilters && (
        <div className="mt-2 flex flex-wrap gap-2">
          {filters.startDate && (
            <span className="inline-flex items-center px-3 py-1 bg-fit-green bg-opacity-10 text-fit-green text-sm rounded-full">
              <Calendar className="w-3 h-3 mr-1" />
              {formatDateDisplay(filters.startDate)} - {formatDateDisplay(filters.endDate || filters.startDate)}
            </span>
          )}
          {filters.activityType && (
            <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
              <Activity className="w-3 h-3 mr-1" />
              {filters.activityType}
            </span>
          )}
          {filters.metric && (
            <span className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
              <Clock className="w-3 h-3 mr-1" />
              {filters.metric}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
