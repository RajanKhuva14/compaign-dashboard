import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export default function MetricCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className = '',
}: MetricCardProps) {
  return (
    <div
      className={`bg-dark-800 border border-dark-700 rounded-lg p-5 hover:border-primary-500 transition-all duration-300 ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-dark-400 text-sm font-medium tracking-wide uppercase">
          {title}
        </span>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-white">{value}</span>
        {trend && (
          <span
            className={`text-sm font-medium ${
              trend.isPositive ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      
      {subtitle && (
        <p className="text-dark-400 text-sm mt-2">{subtitle}</p>
      )}
    </div>
  );
}
