import {
  formatDistance,
  formatSpeed,
  formatPower,
  formatHeartRate,
  formatCadence,
  formatAltitude,
  formatDuration,
  formatDate,
  formatShortDate,
  formatTime,
  getMetricDisplayName,
  getMetricUnit,
  formatMetricValue,
} from './formatters';

describe('Formatters', () => {
  describe('formatDistance', () => {
    it('formats meters to km when >= 1000', () => {
      expect(formatDistance(1500)).toBe('1.50 km');
    });

    it('formats meters to m when < 1000', () => {
      expect(formatDistance(500)).toBe('500 m');
    });

    it('handles null/undefined', () => {
      expect(formatDistance(null)).toBe('N/A');
      expect(formatDistance(undefined)).toBe('N/A');
    });

    it('formats to km when unit is km', () => {
      expect(formatDistance(1500, 'km')).toBe('1.50 km');
    });

    it('formats to miles when unit is miles', () => {
      expect(formatDistance(1609.34, 'miles')).toBe('1.00 mi');
    });
  });

  describe('formatSpeed', () => {
    it('formats mps to km/h by default', () => {
      expect(formatSpeed(10)).toBe('36.0 km/h');
    });

    it('formats to mps when unit is mps', () => {
      expect(formatSpeed(10, 'mps')).toBe('10.0 m/s');
    });

    it('handles null/undefined', () => {
      expect(formatSpeed(null)).toBe('N/A');
    });
  });

  describe('formatPower', () => {
    it('formats watts correctly', () => {
      expect(formatPower(250)).toBe('250 W');
    });

    it('handles null/undefined', () => {
      expect(formatPower(null)).toBe('N/A');
    });
  });

  describe('formatHeartRate', () => {
    it('formats bpm correctly', () => {
      expect(formatHeartRate(120)).toBe('120 bpm');
    });

    it('handles null/undefined', () => {
      expect(formatHeartRate(null)).toBe('N/A');
    });
  });

  describe('formatCadence', () => {
    it('formats rpm correctly', () => {
      expect(formatCadence(90)).toBe('90 rpm');
    });

    it('handles null/undefined', () => {
      expect(formatCadence(null)).toBe('N/A');
    });
  });

  describe('formatAltitude', () => {
    it('formats meters correctly', () => {
      expect(formatAltitude(1500)).toBe('1500 m');
    });

    it('handles null/undefined', () => {
      expect(formatAltitude(null)).toBe('N/A');
    });
  });

  describe('formatDuration', () => {
    it('formats seconds < 60', () => {
      expect(formatDuration(30)).toBe('30 s');
    });

    it('formats minutes when < 3600', () => {
      expect(formatDuration(125)).toBe('2:05');
    });

    it('formats hours:minutes:seconds when >= 3600', () => {
      expect(formatDuration(3665)).toBe('1:01:05');
    });

    it('handles null/undefined', () => {
      expect(formatDuration(null)).toBe('N/A');
    });
  });

  describe('formatDate', () => {
    it('formats date string', () => {
      const dateStr = '2023-07-10T12:00:00Z';
      const result = formatDate(dateStr);
      expect(result).not.toBe('N/A');
      expect(result).toContain('July');
    });

    it('handles null/undefined', () => {
      expect(formatDate(null)).toBe('N/A');
    });
  });

  describe('getMetricDisplayName', () => {
    it('returns display name for known metrics', () => {
      expect(getMetricDisplayName('power')).toBe('Power');
      expect(getMetricDisplayName('heart_rate')).toBe('Heart Rate');
      expect(getMetricDisplayName('avg_power')).toBe('Avg Power');
    });

    it('formats unknown metrics', () => {
      expect(getMetricDisplayName('unknown_metric')).toBe('Unknown Metric');
    });
  });

  describe('getMetricUnit', () => {
    it('returns unit for known metrics', () => {
      expect(getMetricUnit('power')).toBe('W');
      expect(getMetricUnit('speed')).toBe('km/h');
      expect(getMetricUnit('heart_rate')).toBe('bpm');
    });

    it('returns empty string for unknown metrics', () => {
      expect(getMetricUnit('unknown')).toBe('');
    });
  });

  describe('formatMetricValue', () => {
    it('formats power values', () => {
      expect(formatMetricValue('power', 250)).toBe('250 W');
    });

    it('formats speed values', () => {
      expect(formatMetricValue('speed', 10)).toBe('36.0 km/h');
    });

    it('formats distance values', () => {
      expect(formatMetricValue('distance', 1500)).toBe('1.50 km');
    });

    it('handles null/undefined values', () => {
      expect(formatMetricValue('power', null)).toBe('N/A');
    });
  });
});
