import React from 'react';

interface LiveStreamIndicatorProps {
  isActive: boolean;
}

export default function LiveStreamIndicator({ isActive }: LiveStreamIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div
          className={`w-3 h-3 rounded-full ${
            isActive ? 'bg-green-500' : 'bg-gray-500'
          }`}
        />
        {isActive && (
          <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping" />
        )}
      </div>
      <span
        className={`text-sm font-medium ${
          isActive ? 'text-green-400' : 'text-gray-400'
        }`}
      >
        {isActive ? 'Live Updates' : 'Disconnected'}
      </span>
    </div>
  );
}
