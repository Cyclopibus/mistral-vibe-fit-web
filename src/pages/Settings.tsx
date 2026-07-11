import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Settings, Eye, EyeOff, Palette, LayoutGrid, LayoutList, Moon, Sun, RotateCcw } from 'lucide-react';
import { WidgetVisibility, Theme, LayoutMode, ViewMode } from '../types';

interface WidgetConfig {
  id: string;
  name: string;
  description: string;
}

const SettingsPage: React.FC = () => {
  const [widgets, setWidgets] = useLocalStorage<WidgetVisibility>('dashboard-widgets', {
    summary: true,
    power: true,
    speed: true,
    heartRate: true,
    cadence: true,
    altitude: true,
    recentActivities: true,
  });

  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'light');
  const [layout, setLayout] = useLocalStorage<LayoutMode>('dashboard-layout', 'grid');
  const [defaultView, setDefaultView] = useLocalStorage<ViewMode>('default-view', 'both');

  const [isResetting, setIsResetting] = useState<boolean>(false);

  const toggleWidget = (widgetId: string): void => {
    setWidgets(prev => ({
      ...prev,
      [widgetId]: !prev[widgetId]
    }));
  };

  const toggleTheme = (): void => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const setLayoutMode = (mode: LayoutMode): void => {
    setLayout(mode);
  };

  const setDefaultViewMode = (mode: ViewMode): void => {
    setDefaultView(mode);
  };

  const resetSettings = (): void => {
    setIsResetting(true);
    
    // Reset all settings to defaults
    setWidgets({
      summary: true,
      power: true,
      speed: true,
      heartRate: true,
      cadence: true,
      altitude: true,
      recentActivities: true,
    });
    setTheme('light');
    setLayout('grid');
    setDefaultView('both');
    
    // Remove other settings from localStorage
    localStorage.removeItem('fit-dashboard-filters');
    
    setTimeout(() => {
      setIsResetting(false);
    }, 1000);
  };

  const widgetSettings: WidgetConfig[] = [
    { id: 'summary', name: 'Summary Cards', description: 'Show total activities, distance, and duration' },
    { id: 'power', name: 'Power Metrics', description: 'Show power-related widgets' },
    { id: 'speed', name: 'Speed Metrics', description: 'Show speed-related widgets' },
    { id: 'heartRate', name: 'Heart Rate Metrics', description: 'Show heart rate widgets' },
    { id: 'cadence', name: 'Cadence Metrics', description: 'Show cadence widgets' },
    { id: 'altitude', name: 'Altitude Metrics', description: 'Show altitude and elevation widgets' },
    { id: 'recentActivities', name: 'Recent Activities', description: 'Show list of recent activities' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Customize your dashboard experience
        </p>
      </div>

      {/* Theme Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Appearance</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-700">Theme</h3>
              <p className="text-sm text-gray-500">Choose between light and dark mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="w-5 h-5 text-gray-700" />
                  <span className="text-sm font-medium text-gray-700">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-5 h-5 text-gray-700" />
                  <span className="text-sm font-medium text-gray-700">Light</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Layout Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Layout</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-700">Dashboard Layout</h3>
              <p className="text-sm text-gray-500">Choose how widgets are arranged</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLayoutMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  layout === 'grid' 
                    ? 'bg-fit-green text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                title="Grid Layout"
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setLayoutMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  layout === 'list' 
                    ? 'bg-fit-green text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                title="List Layout"
              >
                <LayoutList className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-700">Default View Mode</h3>
              <p className="text-sm text-gray-500">Default view for metrics (list, graph, or both)</p>
            </div>
            <select
              value={defaultView}
              onChange={(e) => setDefaultViewMode(e.target.value as ViewMode)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fit-green focus:border-transparent"
            >
              <option value="list">List Only</option>
              <option value="graph">Graph Only</option>
              <option value="both">Both</option>
            </select>
          </div>
        </div>
      </div>

      {/* Widget Visibility Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Dashboard Widgets</h2>
        <p className="text-gray-600 mb-6">
          Choose which widgets to display on your dashboard
        </p>
        
        <div className="space-y-4">
          {widgetSettings.map(widget => (
            <div
              key={widget.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div>
                <h3 className="font-medium text-gray-900">{widget.name}</h3>
                <p className="text-sm text-gray-500">{widget.description}</p>
              </div>
              
              <button
                onClick={() => toggleWidget(widget.id)}
                className={`p-2 rounded-full transition-colors ${
                  widgets[widget.id as keyof WidgetVisibility] 
                    ? 'bg-fit-green text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {widgets[widget.id as keyof WidgetVisibility] ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reset Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Reset Settings</h2>
        <p className="text-gray-600 mb-6">
          Reset all settings to their default values
        </p>
        
        <button
          onClick={resetSettings}
          disabled={isResetting}
          className="btn btn-danger w-full"
        >
          {isResetting ? (
            <>
              <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
              Resetting...
            </>
          ) : (
            <>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset All Settings
            </>
          )}
        </button>
      </div>

      {/* System Info */}
      <div className="bg-gray-100 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">System Information</h2>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Version</span>
            <span>1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Storage</span>
            <span>Local Storage</span>
          </div>
          <div className="flex justify-between">
            <span>API Status</span>
            <span className="text-green-600 font-medium">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
