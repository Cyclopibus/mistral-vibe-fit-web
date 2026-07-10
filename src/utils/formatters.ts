/**
 * Formatters for FIT metrics data
 */

import { format } from 'date-fns';
import { MetricType } from '../types';

// Format distance based on value
// Returns formatted string with appropriate unit
export const formatDistance = (meters: number | null | undefined, unit: 'km' | 'miles' | 'm' | 'auto' = 'auto'): string => {
  if (meters === null || meters === undefined) return 'N/A';
  
  switch (unit) {
    case 'km':
      return `${(meters / 1000).toFixed(2)} km`;
    case 'miles':
      return `${(meters * 0.000621371).toFixed(2)} mi`;
    case 'm':
      return `${Math.round(meters)} m`;
    default:
      // Auto: use km for > 1000m, m otherwise
      if (meters >= 1000) {
        return `${(meters / 1000).toFixed(2)} km`;
      }
      return `${Math.round(meters)} m`;
  }
};

// Format speed
export const formatSpeed = (mps: number | null | undefined, unit: 'kph' | 'mph' | 'mps' | 'auto' = 'auto'): string => {
  if (mps === null || mps === undefined) return 'N/A';
  
  switch (unit) {
    case 'kph':
      return `${(mps * 3.6).toFixed(1)} km/h`;
    case 'mph':
      return `${(mps * 2.23694).toFixed(1)} mph`;
    case 'mps':
      return `${mps.toFixed(1)} m/s`;
    default:
      return `${(mps * 3.6).toFixed(1)} km/h`;
  }
};

// Format power
export const formatPower = (watts: number | null | undefined): string => {
  if (watts === null || watts === undefined) return 'N/A';
  return `${Math.round(watts)} W`;
};

// Format heart rate
export const formatHeartRate = (bpm: number | null | undefined): string => {
  if (bpm === null || bpm === undefined) return 'N/A';
  return `${Math.round(bpm)} bpm`;
};

// Format cadence
export const formatCadence = (rpm: number | null | undefined): string => {
  if (rpm === null || rpm === undefined) return 'N/A';
  return `${Math.round(rpm)} rpm`;
};

// Format altitude
export const formatAltitude = (meters: number | null | undefined): string => {
  if (meters === null || meters === undefined) return 'N/A';
  return `${Math.round(meters)} m`;
};

// Format temperature
export const formatTemperature = (celsius: number | null | undefined): string => {
  if (celsius === null || celsius === undefined) return 'N/A';
  return `${celsius.toFixed(1)} °C`;
};

// Format duration
export const formatDuration = (seconds: number | null | undefined): string => {
  if (seconds === null || seconds === undefined) return 'N/A';
  
  if (seconds < 60) {
    return `${Math.round(seconds)} s`;
  }
  
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  
  return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Format date
export const formatDate = (dateString: string | null | undefined, formatStr: string = 'PPP'): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return format(date, formatStr);
  } catch {
    return dateString;
  }
};

// Format date for display in tables
export const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return format(date, 'PPpp');
  } catch {
    return dateString;
  }
};

// Format short date
export const formatShortDate = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return format(date, 'MMM d, yyyy');
  } catch {
    return dateString;
  }
};

// Format time only
export const formatTime = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return format(date, 'HH:mm:ss');
  } catch {
    return dateString;
  }
};

// Format number with appropriate precision
export const formatNumber = (value: number | null | undefined, decimals: number = 2): string => {
  if (value === null || value === undefined) return 'N/A';
  return value.toFixed(decimals);
};

// Format percentage
export const formatPercentage = (value: number | null | undefined, decimals: number = 1): string => {
  if (value === null || value === undefined) return 'N/A';
  return `${(value * 100).toFixed(decimals)}%`;
};

// Format energy in kilojoules
export const formatEnergy = (kj: number | null | undefined): string => {
  if (kj === null || kj === undefined) return 'N/A';
  return `${Math.round(kj)} kJ`;
};

// Format calories (1 kJ ≈ 0.239 kcal)
export const formatCalories = (kj: number | null | undefined): string => {
  if (kj === null || kj === undefined) return 'N/A';
  const kcal = kj * 0.239;
  return `${Math.round(kcal)} kcal`;
};

// Get metric display name
export const getMetricDisplayName = (metric: MetricType | string): string => {
  const displayNames: Record<string, string> = {
    power: 'Power',
    speed: 'Speed',
    heart_rate: 'Heart Rate',
    cadence: 'Cadence',
    altitude: 'Altitude',
    distance: 'Distance',
    temperature: 'Temperature',
    position_lat: 'Latitude',
    position_long: 'Longitude',
    time_from_course: 'Time from Course',
    avg_power: 'Avg Power',
    max_power: 'Max Power',
    avg_speed: 'Avg Speed',
    max_speed: 'Max Speed',
    avg_heart_rate: 'Avg Heart Rate',
    max_heart_rate: 'Max Heart Rate',
    avg_cadence: 'Avg Cadence',
    max_cadence: 'Max Cadence',
    total_distance: 'Distance',
    total_ascent: 'Ascent',
    total_descent: 'Descent',
    duration: 'Duration',
  };
  
  return displayNames[metric] || metric.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
};

// Get metric unit
export const getMetricUnit = (metric: MetricType | string): string => {
  const units: Record<string, string> = {
    power: 'W',
    speed: 'km/h',
    heart_rate: 'bpm',
    cadence: 'rpm',
    altitude: 'm',
    distance: 'km',
    temperature: '°C',
    position_lat: '°',
    position_long: '°',
    time_from_course: 's',
    total_distance: 'km',
    total_ascent: 'm',
    total_descent: 'm',
    duration: 's',
  };
  
  return units[metric] || '';
};

// Get color for metric
export const getMetricColor = (metric: MetricType | string): string => {
  const colors: Record<string, string> = {
    power: 'orange',
    speed: 'blue',
    heart_rate: 'red',
    cadence: 'purple',
    altitude: 'green',
    distance: 'teal',
    temperature: 'yellow',
  };
  
  return colors[metric] || 'gray';
};

// Format value based on metric type
export const formatMetricValue = (metric: MetricType | string, value: any): string => {
  switch (metric) {
    case 'power':
      return formatPower(value);
    case 'speed':
      return formatSpeed(value);
    case 'heart_rate':
      return formatHeartRate(value);
    case 'cadence':
      return formatCadence(value);
    case 'altitude':
      return formatAltitude(value);
    case 'distance':
    case 'total_distance':
      return formatDistance(value);
    case 'temperature':
      return formatTemperature(value);
    case 'total_ascent':
    case 'total_descent':
      return formatAltitude(value);
    case 'duration':
      return formatDuration(value);
    default:
      return value !== null && value !== undefined ? value.toString() : 'N/A';
  }
};

// Get metric icon name
export const getMetricIcon = (metric: MetricType | string): string => {
  const icons: Record<string, string> = {
    power: 'zap',
    speed: 'gauge',
    heart_rate: 'heart',
    cadence: 'rotate-cw',
    altitude: 'mountain',
    distance: 'road',
    temperature: 'thermometer',
    position_lat: 'map-pin',
    position_long: 'map-pin',
    time_from_course: 'clock',
  };
  
  return icons[metric] || 'activity';
};

export default {
  formatDistance,
  formatSpeed,
  formatPower,
  formatHeartRate,
  formatCadence,
  formatAltitude,
  formatTemperature,
  formatDuration,
  formatDate,
  formatDateTime,
  formatShortDate,
  formatTime,
  formatNumber,
  formatPercentage,
  formatEnergy,
  formatCalories,
  getMetricDisplayName,
  getMetricUnit,
  getMetricColor,
  formatMetricValue,
  getMetricIcon,
};
