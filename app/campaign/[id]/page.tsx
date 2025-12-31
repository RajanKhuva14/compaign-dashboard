'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiService } from '@/lib/api';
import { Campaign, CampaignInsights, StreamMetrics } from '@/types/api';
import MetricCard from '@/components/MetricCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import PerformanceChart from '@/components/PerformanceChart';
import LiveStreamIndicator from '@/components/LiveStreamIndicator';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatDate,
  getStatusColor,
  getPlatformIcon,
} from '@/lib/utils';

export default function CampaignDetailPage() {
  const params = useParams();
  const campaignId = params.id as string;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [insights, setInsights] = useState<CampaignInsights | null>(null);
  const [streamData, setStreamData] = useState<StreamMetrics[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<'impressions' | 'clicks' | 'conversions' | 'spend'>('impressions');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [campaignData, insightsData] = await Promise.all([
        apiService.getCampaign(campaignId),
        apiService.getCampaignInsights(campaignId),
      ]);

      setCampaign(campaignData.campaign);
      setInsights(insightsData.insights);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const startStreaming = useCallback(() => {
    setIsStreaming(true);
    setStreamData([]);

    const cleanup = apiService.createStreamConnection(
      campaignId,
      (data: StreamMetrics) => {
        setStreamData((prev) => {
          const newData = [...prev, data];
          // Keep only last 10 data points
          return newData.slice(-10);
        });
      },
      (error) => {
        console.error('Stream error:', error);
        setIsStreaming(false);
      }
    );

    return cleanup;
  }, [campaignId]);

  const stopStreaming = () => {
    setIsStreaming(false);
  };

  useEffect(() => {
    fetchData();
  }, [campaignId]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (isStreaming) {
      cleanup = startStreaming();
    }

    return () => {
      if (cleanup) {
        cleanup();
      }
    };
  }, [isStreaming, startStreaming]);

  if (loading && !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <ErrorMessage message={error} retry={fetchData} />
      </div>
    );
  }

  if (!campaign || !insights) {
    return null;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-dark-700 bg-dark-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/"
              className="text-dark-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </Link>
            <div className="flex items-center gap-4">
              <LiveStreamIndicator isActive={isStreaming} />
              {!isStreaming ? (
                <button
                  onClick={() => setIsStreaming(true)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                >
                  Start Live Stream
                </button>
              ) : (
                <button
                  onClick={stopStreaming}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                >
                  Stop Stream
                </button>
              )}
            </div>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {campaign.name}
              </h1>
              <div className="flex items-center gap-4 text-dark-400">
                <span>ID: {campaign.id}</span>
                <span>•</span>
                <span>Brand: {campaign.brand_id}</span>
                <span>•</span>
                <span>Created: {formatDate(campaign.created_at)}</span>
              </div>
            </div>
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold uppercase tracking-wide ${getStatusColor(
                campaign.status
              )} bg-dark-900 border border-current`}
            >
              {campaign.status}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Campaign Details */}
        <section className="mb-8 animate-fadeIn">
          <h2 className="text-2xl font-bold text-white mb-6">Budget & Platforms</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title="Total Budget"
              value={formatCurrency(campaign.budget)}
              icon="💰"
            />
            <MetricCard
              title="Daily Budget"
              value={formatCurrency(campaign.daily_budget)}
              icon="📅"
            />
            <div className="bg-dark-800 border border-dark-700 rounded-lg p-5">
              <span className="text-dark-400 text-sm font-medium tracking-wide uppercase block mb-3">
                Platforms
              </span>
              <div className="flex gap-3">
                {campaign.platforms.map((platform) => (
                  <div
                    key={platform}
                    className="flex items-center gap-2 bg-dark-900 px-4 py-2 rounded-lg"
                  >
                    <span className="text-2xl">{getPlatformIcon(platform)}</span>
                    <span className="text-white font-medium capitalize">
                      {platform}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Performance Metrics */}
        <section className="mb-8 animate-fadeIn">
          <h2 className="text-2xl font-bold text-white mb-6">Performance Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Impressions"
              value={formatNumber(insights.impressions)}
              icon="👁️"
            />
            <MetricCard
              title="Clicks"
              value={formatNumber(insights.clicks)}
              subtitle={`${formatPercentage(insights.ctr)} CTR`}
              icon="🖱️"
            />
            <MetricCard
              title="Conversions"
              value={formatNumber(insights.conversions)}
              subtitle={`${formatPercentage(insights.conversion_rate)} rate`}
              icon="✅"
            />
            <MetricCard
              title="Spend"
              value={formatCurrency(insights.spend)}
              subtitle={`$${insights.cpc.toFixed(2)} CPC`}
              icon="💳"
            />
          </div>
        </section>

        {/* Live Stream Chart */}
        {streamData.length > 0 && (
          <section className="mb-8 animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Live Performance</h2>
              <div className="flex gap-2">
                {(['impressions', 'clicks', 'conversions', 'spend'] as const).map((metric) => (
                  <button
                    key={metric}
                    onClick={() => setSelectedMetric(metric)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-all ${
                      selectedMetric === metric
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-400 hover:bg-dark-700 hover:text-white'
                    }`}
                  >
                    {metric}
                  </button>
                ))}
              </div>
            </div>
            <PerformanceChart data={streamData} metric={selectedMetric} />
          </section>
        )}

        {/* Stream Data Table */}
        {streamData.length > 0 && (
          <section className="animate-fadeIn">
            <h2 className="text-2xl font-bold text-white mb-6">Recent Updates</h2>
            <div className="bg-dark-800 border border-dark-700 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-dark-900 border-b border-dark-700">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Impressions
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Clicks
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Conversions
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Spend
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        CTR
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">
                        Conv. Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-700">
                    {streamData.slice().reverse().map((data, index) => (
                      <tr key={index} className="hover:bg-dark-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-dark-400 font-mono">
                          {new Date(data.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white text-right font-medium">
                          {formatNumber(data.impressions)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white text-right font-medium">
                          {formatNumber(data.clicks)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white text-right font-medium">
                          {formatNumber(data.conversions)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white text-right font-medium">
                          {formatCurrency(data.spend)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 text-right font-medium">
                          {formatPercentage(data.ctr)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 text-right font-medium">
                          {formatPercentage(data.conversion_rate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
