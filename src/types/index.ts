// Main type definitions for the FIT Dashboard application

// ============================================
// API Response Types
// ============================================

export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  database: string;
  version: string;
  timestamp: string;
  error?: string;
}

export interface ApiInfoResponse {
  name: string;
  version: string;
  description: string;
  docs: string;
  health: string;
  endpoints: globalThis.Record<string, string>;
}

export interface UploadResponse {
  activity_id: number;
  message: string;
}

// ============================================
// Activity Types
// ============================================

export interface Activity {
  id: number;
  activity_id: number | null;
  activity_type: string | null;
  start_time: string | null;
  duration: number | null;
  total_distance: number | null;
  total_ascent: number | null;
  total_descent: number | null;
  num_sessions: number | null;
  num_laps: number | null;
  user_id: number | null;
  device_id: number | null;
}

export interface Session {
  id: number;
  session_id: number | null;
  start_time: string | null;
  total_elapsed_time: number | null;
  total_timer_time: number | null;
  total_distance: number | null;
  total_ascent: number | null;
  total_descent: number | null;
  avg_speed: number | null;
  max_speed: number | null;
  avg_heart_rate: number | null;
  max_heart_rate: number | null;
  avg_cadence: number | null;
  max_cadence: number | null;
  avg_power: number | null;
  max_power: number | null;
  sport: string | null;
  sub_sport: string | null;
}

export interface Lap {
  id: number;
  lap_id: number | null;
  start_time: string | null;
  total_elapsed_time: number | null;
  total_timer_time: number | null;
  total_distance: number | null;
  total_ascent: number | null;
  total_descent: number | null;
  avg_speed: number | null;
  max_speed: number | null;
  avg_heart_rate: number | null;
  max_heart_rate: number | null;
  avg_cadence: number | null;
  max_cadence: number | null;
  avg_power: number | null;
  max_power: number | null;
  intensity: string | null;
}

export interface FitRecord {
  id: number;
  timestamp: string | null;
  position_lat: number | null;
  position_long: number | null;
  distance: number | null;
  speed: number | null;
  cadence: number | null;
  power: number | null;
  heart_rate: number | null;
  altitude: number | null;
  temperature: number | null;
  time_from_course: number | null;
}

export interface ActivityData {
  activity: Activity;
  sessions: Session[];
  laps: Lap[];
  records: FitRecord[];
}

export interface ActivitiesResponse {
  activities: Activity[];
  total_count: number;
  limit: number;
  offset: number;
}

export interface ActivitiesQueryParams {
  user_id?: number;
  start_date?: string;
  end_date?: string;
  activity_type?: string;
  limit?: number;
  offset?: number;
}

// ============================================
// Statistics Types
// ============================================

export interface Statistics {
  metric: string;
  activity_count: number;
  total_distance_meters: number;
  total_duration_seconds: number;
  count: number;
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  sum: number;
  p25: number;
  p75: number;
}

export interface StatsResponse {
  metric: string;
  statistics: Statistics;
}

export interface StatsQueryParams {
  user_id?: number;
  start_date?: string;
  end_date?: string;
  metric?: string;
  activity_type?: string;
}

// ============================================
// Trends Types
// ============================================

export interface TrendDataPoint {
  count: number;
  mean: number;
  min: number;
  max: number;
  total: number;
}

export interface TrendsResponse {
  metric: string;
  time_window: string;
  data: globalThis.Record<string, TrendDataPoint>;
}

export interface TrendsQueryParams {
  user_id?: number;
  start_date?: string;
  end_date?: string;
  metric?: string;
  activity_type?: string;
  time_window?: 'daily' | 'weekly' | 'monthly';
}

// ============================================
// Bike Metrics Types
// ============================================

export interface PowerMetrics {
  avg_watts: number;
  max_watts: number;
  min_watts: number;
  std_watts: number;
  total_kilojoules: number | null;
}

export interface CadenceMetrics {
  avg_rpm: number;
  max_rpm: number;
  min_rpm: number;
  std_rpm: number;
}

export interface SpeedMetrics {
  avg_mps: number;
  avg_kph: number;
  max_mps: number;
  max_kph: number;
  min_mps: number;
  std_mps: number;
}

export interface HeartRateMetrics {
  avg_bpm: number;
  max_bpm: number;
  min_bpm: number;
  std_bpm: number;
}

export interface AltitudeMetrics {
  avg_meters: number;
  max_meters: number;
  min_meters: number;
  ascent_meters: number;
  descent_meters: number;
}

export interface GpsMetrics {
  points: number;
  has_gps: boolean;
}

export interface BikeMetrics {
  activity_id: number;
  activity_type: string | null;
  start_time: string | null;
  power?: PowerMetrics;
  cadence?: CadenceMetrics;
  speed?: SpeedMetrics;
  heart_rate?: HeartRateMetrics;
  gps?: GpsMetrics;
  altitude?: AltitudeMetrics;
  error?: string;
}

// ============================================
// Comparison Types
// ============================================

export interface ActivityComparison {
  id: number;
  activity_type: string | null;
  start_time: string | null;
  duration_seconds: number | null;
  total_distance_meters: number | null;
  total_ascent_meters: number | null;
  total_descent_meters: number | null;
  num_sessions: number | null;
  num_laps: number | null;
  [key: string]: any;
}

export interface ComparisonResponse {
  comparison: globalThis.Record<string, ActivityComparison>;
  summary?: globalThis.Record<string, any>;
}

// ============================================
// Filter Types
// ============================================

export interface Filters {
  startDate?: string;
  endDate?: string;
  activityType?: string;
  metric?: string;
  timeWindow?: string;
}

export interface DateRange {
  min: string | null;
  max: string | null;
}

// ============================================
// Widget Types
// ============================================

export interface WidgetVisibility {
  summary?: boolean;
  power?: boolean;
  speed?: boolean;
  heartRate?: boolean;
  cadence?: boolean;
  altitude?: boolean;
  recentActivities?: boolean;
  [key: string]: boolean | undefined;
}

export interface WidgetConfig {
  id: string;
  name: string;
  description: string;
  visible?: boolean;
}

// ============================================
// Chart Types
// ============================================

export type ChartType = 'line' | 'bar' | 'area';

export interface ChartDataPoint {
  [key: string]: string | number | null;
}

export interface MetricChartData {
  timestamp?: string | undefined;
  time?: string | undefined;
  name?: string | undefined;
  value?: number | undefined;
  [metric: string]: number | string | null | undefined;
}

// ============================================
// Upload Types
// ============================================

export interface UploadProgress {
  loaded: number;
  total: number;
  percent: number;
}

// ============================================
// UI State Types
// ============================================

export type ViewMode = 'list' | 'graph' | 'both';

export type SortDirection = 'asc' | 'desc';

export type SortBy = 'date' | 'distance' | 'duration' | 'power' | 'speed';

export type Theme = 'light' | 'dark';

export type LayoutMode = 'grid' | 'list';

// ============================================
// Metric Types
// ============================================

export type MetricType = 
  | 'power'
  | 'speed'
  | 'heart_rate'
  | 'cadence'
  | 'altitude'
  | 'distance'
  | 'temperature'
  | 'position_lat'
  | 'position_long'
  | 'time_from_course'
  | 'avg_power'
  | 'max_power'
  | 'avg_speed'
  | 'max_speed'
  | 'avg_heart_rate'
  | 'max_heart_rate'
  | 'avg_cadence'
  | 'max_cadence'
  | 'total_distance'
  | 'total_ascent'
  | 'total_descent'
  | 'duration'
  | 'date'
  | 'count';

export interface MetricConfig {
  id: MetricType;
  name: string;
  unit: string;
  color: string;
  icon: string;
}

// ============================================
// API Error Types
// ============================================

export interface ApiError {
  message: string;
  code?: number;
  details?: any;
}

// ============================================
// Component Props Types
// ============================================

export interface MetricCardProps {
  title?: string;
  value: any;
  metric?: MetricType;
  icon?: React.ReactNode;
  change?: number;
  changeType?: 'positive' | 'negative' | 'neutral';
  subtitle?: string;
  className?: string;
  showIcon?: boolean;
  compact?: boolean;
}

export interface MetricChartProps {
  data: MetricChartData[];
  metric?: MetricType;
  type?: ChartType;
  title?: string;
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  syncId?: string;
  className?: string;
}

export interface MetricListProps {
  data: FitRecord[] | any[];
  metrics?: MetricType[] | string[];
  title?: string;
  className?: string;
  showHeader?: boolean;
  compact?: boolean;
}

export interface ActivityCardProps {
  activity: Activity;
  className?: string;
}

export interface FilterBarProps {
  onFilterChange: (filters: Filters) => void;
  availableActivityTypes?: string[];
  dateRange?: DateRange | null;
  className?: string;
}

export interface WidgetContainerProps {
  children: React.ReactNode;
  title: string;
  widgetId: string;
  onToggleVisibility?: (widgetId: string) => void;
  onRemove?: (widgetId: string) => void;
  isVisible?: boolean;
  allowRemove?: boolean;
  allowToggle?: boolean;
  className?: string;
  headerActions?: React.ReactNode;
}

export interface UploadZoneProps {
  onUpload: (file: File) => Promise<UploadResponse | void>;
  accept?: globalThis.Record<string, string[]>;
  maxSize?: number;
  className?: string;
}

// ============================================
// Hook Return Types
// ============================================

export interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  fetchData: (params?: any) => Promise<T | void>;
  clear: () => void;
}

export interface UseActivitiesReturn {
  activities: Activity[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  params: ActivitiesQueryParams;
  fetchActivities: (params?: ActivitiesQueryParams) => Promise<ActivitiesResponse | void>;
  refresh: () => void;
}

export interface UseActivityReturn {
  activity: ActivityData | null;
  loading: boolean;
  error: string | null;
  fetchActivity: () => Promise<ActivityData | void>;
}

export interface UseStatsReturn {
  stats: StatsResponse | null;
  loading: boolean;
  error: string | null;
  fetchStats: (params?: StatsQueryParams) => Promise<StatsResponse | void>;
}

export interface UseTrendsReturn {
  trends: TrendsResponse | null;
  loading: boolean;
  error: string | null;
  fetchTrends: (params?: TrendsQueryParams) => Promise<TrendsResponse | void>;
}

export interface UseBikeMetricsReturn {
  metrics: BikeMetrics | null;
  loading: boolean;
  error: string | null;
  fetchBikeMetrics: () => Promise<BikeMetrics | void>;
}

export interface UseUploadReturn {
  uploading: boolean;
  error: string | null;
  result: UploadResponse | null;
  upload: (file: File) => Promise<UploadResponse | void>;
  clear: () => void;
}

export interface UseHealthCheckReturn {
  healthy: boolean | null;
  loading: boolean;
  error: string | null;
  checkHealth: () => Promise<HealthCheckResponse | void>;
}

export type UseLocalStorageReturn<T> = [T, (value: T | ((val: T) => T)) => void];

export interface UseWidgetVisibilityReturn {
  widgets: WidgetVisibility;
  toggleWidget: (widgetId: string) => void;
  showWidget: (widgetId: string) => void;
  hideWidget: (widgetId: string) => void;
  isWidgetVisible: (widgetId: string) => boolean;
  resetWidgets: () => void;
}

export interface UseDashboardLayoutReturn {
  layout: any;
  updateLayout: (newLayout: any) => void;
  resetLayout: () => void;
}

export interface UseFiltersReturn {
  filters: Filters;
  updateFilter: (key: string, value: any) => void;
  updateMultipleFilters: (newFilters: Partial<Filters>) => void;
  clearFilters: () => void;
}

// Export renamed types for compatibility
export type Record = FitRecord;