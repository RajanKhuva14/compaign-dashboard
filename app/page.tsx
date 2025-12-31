'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiService } from '@/lib/api';
import { Campaign, GlobalInsights } from '@/types/api';
import MetricCard from '@/components/MetricCard';
import CampaignCard from '@/components/CampaignCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
} from '@/lib/utils';

export default function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [insights, setInsights] = useState<GlobalInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'completed'>('all');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [campaignsData, insightsData] = await Promise.all([
        apiService.getCampaigns(),
        apiService.getGlobalInsights(),
      ]);

      setCampaigns(campaignsData.campaigns);
      setInsights(insightsData.insights);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredCampaigns = campaigns.filter((campaign) => {
    if (filter === 'all') return true;
    return campaign.status === filter;
  });

  if (loading && !insights) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !insights) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <ErrorMessage message={error} retry={fetchData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-dark-700 bg-dark-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                Campaign Dashboard
              </h1>
              <p className="text-dark-400">
                Monitor and analyze your campaigns in real-time
              </p>
            </div>
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              disabled={loading}
            >
              <span>↻</span>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Global Insights */}
        {insights && (
          <section className="mb-12 animate-fadeIn">
            <h2 className="text-2xl font-bold text-white mb-6">
              Global Insights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <MetricCard
                title="Total Campaigns"
                value={insights.total_campaigns}
                subtitle={`${insights.active_campaigns} active`}
                icon="📊"
              />
              <MetricCard
                title="Total Impressions"
                value={formatNumber(insights.total_impressions)}
                icon="👁️"
              />
              <MetricCard
                title="Total Clicks"
                value={formatNumber(insights.total_clicks)}
                subtitle={`${formatPercentage(insights.avg_ctr)} CTR`}
                icon="🖱️"
              />
              <MetricCard
                title="Total Conversions"
                value={formatNumber(insights.total_conversions)}
                subtitle={`${formatPercentage(insights.avg_conversion_rate)} rate`}
                icon="✅"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MetricCard
                title="Total Spend"
                value={formatCurrency(insights.total_spend)}
                icon="💰"
              />
              <MetricCard
                title="Average CPC"
                value={`$${insights.avg_cpc.toFixed(2)}`}
                subtitle="Cost per click"
                icon="💳"
              />
              <MetricCard
                title="Campaign Status"
                value={`${insights.active_campaigns}/${insights.total_campaigns}`}
                subtitle={`${insights.paused_campaigns} paused, ${insights.completed_campaigns} completed`}
                icon="📈"
              />
            </div>
          </section>
        )}

        {/* Campaigns List */}
        <section className="animate-fadeIn">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Campaigns</h2>
            <div className="flex gap-2">
              {(['all', 'active', 'paused', 'completed'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    filter === status
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-800 text-dark-400 hover:bg-dark-700 hover:text-white'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : filteredCampaigns.length === 0 ? (
            <div className="bg-dark-800 border border-dark-700 rounded-lg p-12 text-center">
              <p className="text-dark-400 text-lg">No campaigns found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
