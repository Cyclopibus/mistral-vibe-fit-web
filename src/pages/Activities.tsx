import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useActivities, useHealthCheck } from '../hooks/useApi';
import ActivityCard from '../components/ActivityCard';
import FilterBar from '../components/FilterBar';
import { Plus, Search, Calendar, Activity as ActivityIcon, Clock, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { formatDate, formatDistance, formatDuration } from '../utils/formatters';
import { Filters, Activity } from '../types';

const Activities: React.FC = () => {
  const { activities, loading, totalCount, fetchActivities, refresh } = useActivities({
    limit: 20,
    offset: 0,
  });
  
  const { healthy } = useHealthCheck();
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<Filters>({
    startDate: '',
    endDate: '',
    activityType: '',
  });
  const [sortBy, setSortBy] = useState<'date' | 'distance' | 'duration'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(20);

  // Get available activity types
  const activityTypes: string[] = Array.from(new Set(activities.map((a: any) => a.activity.activity_type).filter(Boolean))) as string[];

  // Filter and sort activities
  const filteredActivities = activities
    .filter((activity: any) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const activityType = (activity.activity.activity_type || '').toLowerCase();
        const activityId = activity.activity.id.toString();
        
        if (!activityType.includes(query) && !activityId.includes(query)) {
          return false;
        }
      }
      
      // Date filters
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        const activityDate = new Date(activity.activity.start_time || '');
        if (activityDate < startDate) return false;
      }
      
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        const activityDate = new Date(activity.activity.start_time || '');
        if (activityDate > endDate) return false;
      }
      
      // Activity type filter
      if (filters.activityType && activity.activity.activity_type !== filters.activityType) {
        return false;
      }
      
      return true;
    })
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case 'date':
          return sortDirection === 'desc' 
            ? new Date(b.activity.start_time || '').getTime() - new Date(a.activity.start_time || '').getTime()
            : new Date(a.activity.start_time || '').getTime() - new Date(b.activity.start_time || '').getTime();
        case 'distance':
          return sortDirection === 'desc'
            ? (b.activity.total_distance || 0) - (a.activity.total_distance || 0)
            : (a.activity.total_distance || 0) - (b.activity.total_distance || 0);
        case 'duration':
          return sortDirection === 'desc'
            ? (b.activity.duration || 0) - (a.activity.duration || 0)
            : (a.activity.duration || 0) - (b.activity.duration || 0);
        default:
          return 0;
      }
    });

  // Pagination
  const totalPages: number = Math.ceil(filteredActivities.length / itemsPerPage);
  const paginatedActivities: any[] = filteredActivities.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const handleFilterChange = (newFilters: Filters): void => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  };

  const handleSort = (newSortBy: 'date' | 'distance' | 'duration'): void => {
    if (sortBy === newSortBy) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (column: 'date' | 'distance' | 'duration'): React.ReactNode => {
    if (sortBy !== column) return null;
    return sortDirection === 'asc' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;
  };

  const loadMore = useCallback(() => {
    fetchActivities({
      limit: itemsPerPage,
      offset: page * itemsPerPage,
      ...filters,
    });
    setPage(prev => prev + 1);
  }, [fetchActivities, filters, itemsPerPage, page]);

  const refreshData = useCallback(() => {
    refresh();
  }, [refresh]);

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
          <h1 className="text-3xl font-bold text-gray-900">Activities</h1>
          <p className="text-gray-600 mt-1">
            Browse and manage your FIT file activities
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={refreshData}
            className="btn btn-secondary"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <Link to="/upload" className="btn btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            Upload Activity
          </Link>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        onFilterChange={handleFilterChange}
        availableActivityTypes={activityTypes}
      />

      {/* Search and Sort */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <button
              onClick={() => handleSort('date')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors ${
                sortBy === 'date' 
                  ? 'bg-fit-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Date</span>
              {getSortIcon('date')}
            </button>
            <button
              onClick={() => handleSort('distance')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors ${
                sortBy === 'distance' 
                  ? 'bg-fit-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <ActivityIcon className="w-4 h-4" />
              <span>Distance</span>
              {getSortIcon('distance')}
            </button>
            <button
              onClick={() => handleSort('duration')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors ${
                sortBy === 'duration' 
                  ? 'bg-fit-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Duration</span>
              {getSortIcon('duration')}
            </button>
          </div>
        </div>
      </div>

      {/* Activities Grid */}
      {loading && paginatedActivities.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-fit-green border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-600 mt-4">Loading activities...</p>
        </div>
      ) : paginatedActivities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedActivities.map((activity: any) => (
            <ActivityCard
              key={activity.activity.id}
              activity={activity.activity}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ActivityIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No activities found</h3>
          <p className="text-gray-500 text-sm">
            {searchQuery || Object.values(filters).some(f => f) 
              ? 'No activities match your filters' 
              : 'Upload your first FIT file to start tracking'}
          </p>
          {!searchQuery && !Object.values(filters).some(f => f) && (
            <Link to="/upload" className="btn btn-primary mt-4">
              <Plus className="w-4 h-4 mr-2" />
              Upload Activity
            </Link>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="text-sm text-gray-600">
            Showing {((page - 1) * itemsPerPage) + 1}-{Math.min(page * itemsPerPage, filteredActivities.length)} of {filteredActivities.length} activities
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(prev => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
            >
              Previous
            </button>
            
            <span className="px-4 py-2 text-sm font-medium text-gray-700">
              Page {page} of {totalPages}
            </span>
            
            <button
              onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Load more button for infinite scroll */}
      {page * itemsPerPage < totalCount && (
        <div className="text-center">
          <button
            onClick={loadMore}
            disabled={loading}
            className="btn btn-secondary"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Activities;
