import React, { useState } from 'react';
import { Eye, EyeOff, Settings, X } from 'lucide-react';
import { WidgetContainerProps } from '../types';

const WidgetContainer: React.FC<WidgetContainerProps> = ({
  children,
  title,
  widgetId,
  onToggleVisibility,
  onRemove,
  isVisible = true,
  allowRemove = false,
  allowToggle = true,
  className = '',
  headerActions,
}) => {
  const [showSettings, setShowSettings] = useState<boolean>(false);

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`widget-container ${className}`}>
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-2">
            <h3 className="card-title">{title}</h3>
            {allowToggle && onToggleVisibility && (
              <button
                onClick={() => onToggleVisibility(widgetId)}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                title="Toggle visibility"
              >
                {isVisible ? (
                  <Eye className="w-4 h-4 text-gray-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                )}
              </button>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {headerActions && (
              <>
                {headerActions}
                <span className="text-gray-300">|</span>
              </>
            )}
            
            {allowRemove && onRemove && (
              <button
                onClick={() => onRemove(widgetId)}
                className="p-1 rounded-lg hover:bg-red-50 transition-colors"
                title="Remove widget"
              >
                <X className="w-4 h-4 text-red-500" />
              </button>
            )}
            
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
              title="Widget settings"
            >
              <Settings className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
        
        {children}
      </div>
    </div>
  );
};

// Widget selector for adding new widgets
interface WidgetSelectorProps {
  availableWidgets: Array<{ id: string; name: string }>;
  onAddWidget: (widgetId: string) => void;
  className?: string;
}

const WidgetSelector: React.FC<WidgetSelectorProps> = ({ availableWidgets, onAddWidget, className = '' }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  if (!availableWidgets || availableWidgets.length === 0) {
    return null;
  }

  return (
    <div className={`widget-selector ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary w-full justify-center"
      >
        Add Widget
      </button>
      
      {isOpen && (
        <div className="mt-2 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Available Widgets</h4>
          <ul className="space-y-2">
            {availableWidgets.map(widget => (
              <li key={widget.id}>
                <button
                  onClick={() => {
                    onAddWidget(widget.id);
                    setIsOpen(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
                >
                  {widget.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export { WidgetSelector };
export default WidgetContainer;
