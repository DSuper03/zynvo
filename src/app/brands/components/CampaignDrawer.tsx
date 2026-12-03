'use client';

import { useState } from 'react';
import {
  X,
  ExternalLink,
  MapPin,
  Users,
  Calendar,
  Building2,
  Check,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import SidePanel from '@/components/ui/side-panel';
import Image from 'next/image';

interface CampaignDrawerProps {
  campaign: any;
  isOpen: boolean;
  onClose: () => void;
}

export function CampaignDrawer({
  campaign,
  isOpen,
  onClose,
}: CampaignDrawerProps) {
  const [showComingSoon, setShowComingSoon] = useState(false);

  if (!campaign) return null;

  return (
    <SidePanel open={isOpen} title={campaign.campaignName} onClose={onClose}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-900">
              <Image
                src={campaign.logo}
                alt={campaign.brand}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {campaign.campaignName}
              </h2>
              <p className="text-sm text-gray-400">{campaign.brand}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close details"
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Campaign Details */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-2">Campaign</h3>
          <p className="text-gray-300 mb-4">{campaign.description}</p>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <MapPin className="h-4 w-4 text-yellow-400" />
              <span>{campaign.location}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Users className="h-4 w-4 text-yellow-400" />
              <span>{campaign.expectedAudience}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Calendar className="h-4 w-4 text-yellow-400" />
              <span>
                Deadline: {new Date(campaign.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Cities */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-2">Cities</h3>
          <div className="flex flex-wrap gap-2">
            {campaign.cities.map((city: string) => (
              <Badge
                key={city}
                variant="outline"
                className="border-gray-700 text-gray-300"
              >
                {city}
              </Badge>
            ))}
          </div>
        </div>

        {/* Preferred Events */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-2">
            Preferred Events
          </h3>
          <div className="flex flex-wrap gap-2">
            {campaign.preferredEvents.map((event: string) => (
              <Badge
                key={event}
                variant="outline"
                className="border-gray-700 text-gray-300"
              >
                {event}
              </Badge>
            ))}
          </div>
        </div>

        {/* Brand Provides */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-yellow-400" />
            Brand Provides
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(campaign.brandProvides).map(([key, value]) => {
              if (value === true) {
                return (
                  <div
                    key={key}
                    className="flex items-center gap-2 text-sm text-gray-300"
                  >
                    <Check className="h-4 w-4 text-green-400" />
                    <span className="capitalize">{key}</span>
                  </div>
                );
              }
              if (typeof value === 'string' && value) {
                return (
                  <div
                    key={key}
                    className="flex items-center gap-2 text-sm text-gray-300"
                  >
                    <Check className="h-4 w-4 text-green-400" />
                    <span>{value}</span>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Brand Expects */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-3">
            Brand Expects
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(campaign.brandExpects).map(([key, value]) => {
              if (value === true) {
                return (
                  <div
                    key={key}
                    className="flex items-center gap-2 text-sm text-gray-300"
                  >
                    <div className="h-4 w-4 rounded-full border-2 border-yellow-400" />
                    <span className="capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* About Brand */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-2">About Brand</h3>
          <p className="text-gray-300 text-sm">{campaign.about}</p>
        </div>

        {showComingSoon && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-4 text-sm leading-relaxed text-zinc-300"
          >
            <p className="font-medium text-white">
              Direct applications are coming soon.
            </p>
            <p className="mt-1">
              For now, visit the brand website to get in touch.
            </p>
            <button
              type="button"
              onClick={() => setShowComingSoon(false)}
              className="mt-3 text-xs text-yellow-300"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Actions */}
        <div className="space-y-3 sticky bottom-0 bg-gray-950 pt-4 border-t border-gray-800">
          <Button
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-semibold"
            onClick={() => setShowComingSoon(true)}
          >
            <Check className="h-4 w-4 mr-2" />
            Apply for Partnership
          </Button>
          <Button
            variant="outline"
            className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
            onClick={() => window.open(campaign.website, '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Visit Website
          </Button>
        </div>
      </div>
    </SidePanel>
  );
}
