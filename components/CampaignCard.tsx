import React from 'react';
import Link from 'next/link';
import { Campaign } from '@/types/api';
import { formatCurrency, formatDate, getStatusColor, getPlatformIcon } from '@/lib/utils';

interface CampaignCardProps {
  campaign: Campaign;
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
  return (
    <Link href={`/campaign/${campaign.id}`}>
      <div className="bg-dark-800 border border-dark-700 rounded-lg p-5 hover:border-primary-500 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-300 cursor-pointer group">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary-400 transition-colors">
              {campaign.name}
            </h3>
            <p className="text-dark-400 text-sm">ID: {campaign.id}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusColor(
              campaign.status
            )} bg-dark-900 border border-current`}
          >
            {campaign.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-dark-400 text-xs mb-1">Total Budget</p>
            <p className="text-white font-bold text-lg">
              {formatCurrency(campaign.budget)}
            </p>
          </div>
          <div>
            <p className="text-dark-400 text-xs mb-1">Daily Budget</p>
            <p className="text-white font-bold text-lg">
              {formatCurrency(campaign.daily_budget)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-dark-700">
          <div className="flex gap-2">
            {campaign.platforms.map((platform) => (
              <span
                key={platform}
                className="text-xl"
                title={platform}
              >
                {getPlatformIcon(platform)}
              </span>
            ))}
          </div>
          <p className="text-dark-400 text-xs">
            {formatDate(campaign.created_at)}
          </p>
        </div>
      </div>
    </Link>
  );
}
