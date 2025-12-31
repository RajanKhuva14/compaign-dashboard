import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { StreamMetrics } from '@/types/api';

interface PerformanceChartProps {
  data: StreamMetrics[];
  metric: 'impressions' | 'clicks' | 'conversions' | 'spend';
}

const metricConfig = {
  impressions: { color: '#ef5844', label: 'Impressions' },
  clicks: { color: '#f88171', label: 'Clicks' },
  conversions: { color: '#dc3a26', label: 'Conversions' },
  spend: { color: '#b92e1c', label: 'Spend ($)' },
};

export default function PerformanceChart({ data, metric }: PerformanceChartProps) {
  const config = metricConfig[metric];

  const chartData = data.map((item, index) => ({
    time: new Date(item.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    value: item[metric],
  }));

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg p-6">
      <h3 className="text-white font-bold text-lg mb-4">{config.label} Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#3d3f46" />
          <XAxis
            dataKey="time"
            stroke="#9ea2aa"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#9ea2aa"
            style={{ fontSize: '12px' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#2a2c31',
              border: '1px solid #4a4d56',
              borderRadius: '8px',
              color: '#fff',
            }}
            labelStyle={{ color: '#9ea2aa' }}
          />
          <Legend
            wrapperStyle={{ color: '#9ea2aa' }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={config.color}
            strokeWidth={3}
            dot={{ fill: config.color, r: 4 }}
            activeDot={{ r: 6 }}
            name={config.label}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
