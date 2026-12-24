"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  MousePointerClick,
  Percent,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  MapPin,
  MessageCircle,
  UserPlus,
  Share2,
  Link2,
  Copy,
  Check,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/business-config";
import { AnalyticsEvent, Registration } from "@/lib/supabase";
import {
  computeAnalyticsSummary,
  DateRangeKey,
} from "@/lib/analytics-metrics";

interface AnalyticsPanelProps {
  events: AnalyticsEvent[];
  registrations: Registration[];
  tableMissing: boolean;
  ignoreOwnBrowser: boolean;
  onToggleIgnoreOwnBrowser: (next: boolean) => void;
  onClearAnalytics: () => Promise<void>;
  isClearing: boolean;
}

const RANGE_OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "all", label: "All Time" },
];

const UTM_PRESETS = [
  { label: "Facebook Ad", source: "facebook", medium: "paid_social", campaign: "banasree_offer" },
  { label: "Instagram Bio", source: "instagram", medium: "social", campaign: "profile_bio" },
  { label: "Banasree Flyer QR", source: "flyer_banasree", medium: "qr", campaign: "local_print" },
  { label: "WhatsApp Status", source: "whatsapp", medium: "status", campaign: "member_referral" },
];

export default function AnalyticsPanel({
  events,
  registrations,
  tableMissing,
  ignoreOwnBrowser,
  onToggleIgnoreOwnBrowser,
  onClearAnalytics,
  isClearing,
}: AnalyticsPanelProps) {
  const [range, setRange] = useState<DateRangeKey>("30d");

  // Marketing Link Builder state
  const [utmTarget, setUtmTarget] = useState<"/" | "/join">("/");
  const [utmSource, setUtmSource] = useState("facebook");
  const [utmMedium, setUtmMedium] = useState("social");
  const [utmCampaign, setUtmCampaign] = useState("banasree_launch");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const summary = useMemo(
    () => computeAnalyticsSummary(events, registrations, range),
    [events, registrations, range]
  );

  const generatedUtmUrl = useMemo(() => {
    const base = `${SITE_CONFIG.url}${utmTarget === "/join" ? "/join" : "/"}`;
    const params = new URLSearchParams();
    const clean = (s: string) =>
      s
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "_")
        .replace(/^_+|_+$/g, "");
    if (clean(utmSource)) params.set("utm_source", clean(utmSource));
    if (clean(utmMedium)) params.set("utm_medium", clean(utmMedium));
    if (clean(utmCampaign)) params.set("utm_campaign", clean(utmCampaign));
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }, [utmTarget, utmSource, utmMedium, utmCampaign]);

  const handleCopyUtm = async () => {
    try {
      await navigator.clipboard.writeText(generatedUtmUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const maxDailyVisits = Math.max(
    1,
    ...summary.dailySeries.map((d) => d.uniqueVisits)
  );
  const topChannel = summary.topSources[0];
  const totalDeviceSessions = Math.max(
    1,
    summary.devices.mobile + summary.devices.desktop + summary.devices.tablet
  );

  return (
    <div className="space-y-6">
      {/* Header & Date Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Privacy-First Traffic &amp; Marketing
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Cookie-free visits, UTM sources, high-intent clicks &amp; rough edge geo (no GPS or IPs stored).
          </p>
        </div>

        <div className="inline-flex items-center bg-white p-1 rounded-full border border-slate-200 shadow-sm self-start sm:self-auto">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setRange(opt.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                range === opt.key
                  ? "bg-[#FF3B30] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Missing Table Setup Notice */}
      {tableMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs">
          <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Database migration pending</p>
            <p className="leading-relaxed text-amber-800">
              Run the updated <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">src/lib/schema.sql</code> in your Supabase SQL Editor to create the <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">analytics_events</code> table and activate live visitor tracking.
            </p>
          </div>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#FF3B30] to-[#B91C1C] rounded-3xl p-5 text-white shadow-lg shadow-[#FF3B30]/20 flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
              Unique Visits
            </span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Eye size={16} />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black tracking-tight">
              {summary.uniqueVisits.toLocaleString()}
            </div>
          </div>
          <div className="text-xs font-semibold opacity-90 pt-2 border-t border-white/20 flex items-center justify-between">
            <span>Total Page Views</span>
            <span>{summary.totalPageViews.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              High-Intent Clicks
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MousePointerClick size={16} />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {summary.totalIntentClicks.toLocaleString()}
            </div>
          </div>
          <div className="text-[11px] font-semibold text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span>WA: {summary.whatsappClicks}</span>
            <span>Join: {summary.joinCtaClicks}</span>
            <span>Maps: {summary.mapsClicks}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Signup Conversion
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <Percent size={16} />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {summary.conversionRate.toFixed(1)}%
            </div>
          </div>
          <div className="text-xs font-semibold text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>Applications</span>
            <span className="text-slate-900 font-bold">{summary.signupsCount}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Top Channel
            </span>
            <div className="w-8 h-8 rounded-full bg-red-50 text-[#FF3B30] flex items-center justify-center">
              <Share2 size={16} />
            </div>
          </div>
          <div className="my-2">
            <div className="text-xl font-black text-slate-900 tracking-tight truncate">
              {topChannel ? topChannel.label : "No visits yet"}
            </div>
          </div>
          <div className="text-xs font-semibold text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>Traffic Share</span>
            <span className="text-slate-900 font-bold">
              {topChannel ? `${topChannel.sharePct}% (${topChannel.count})` : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Live Daily Visitor Chart */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Daily Unique Visits ({summary.dailySeries.length} Days)
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              Each bar shows unique tab visits (hover for total page views)
            </p>
          </div>
          <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
            Live Data
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 h-40 pt-6 px-1">
          {summary.dailySeries.map((day, idx) => {
            const pct =
              day.uniqueVisits > 0
                ? Math.max(12, Math.round((day.uniqueVisits / maxDailyVisits) * 100))
                : 4;
            const isLatest = idx === summary.dailySeries.length - 1;
            return (
              <div
                key={day.dateKey}
                className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                title={`${day.dateKey}: ${day.uniqueVisits} unique visits, ${day.pageViews} page views`}
              >
                <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-900 transition-colors">
                  {day.uniqueVisits > 0 ? day.uniqueVisits : ""}
                </span>
                <div
                  className={`w-full max-w-[40px] rounded-full transition-all ${
                    day.uniqueVisits === 0
                      ? "bg-slate-100"
                      : isLatest
                      ? "bg-[#FF3B30] shadow-md shadow-[#FF3B30]/30"
                      : "bg-red-200 group-hover:bg-[#FF3B30]"
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[10px] font-semibold text-slate-500 truncate max-w-full">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breakdown Grid Row 1: Marketing Sources + High-Intent Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Marketing Sources & Campaigns */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Marketing Sources &amp; Referrers
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              Where visitors came from (Facebook, Instagram, Google, QR flyers, Direct)
            </p>
          </div>

          {summary.topSources.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-2xl text-xs text-slate-400 font-medium">
              No traffic sources recorded for this period yet.
            </div>
          ) : (
            <div className="space-y-3">
              {summary.topSources.map((src) => (
                <div key={src.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{src.label}</span>
                    <span className="font-semibold text-slate-500">
                      {src.count} visits ({src.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#FF3B30] rounded-full transition-all"
                      style={{ width: `${Math.max(4, src.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {summary.topCampaigns.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Active UTM Campaigns
              </p>
              <div className="flex flex-wrap gap-2">
                {summary.topCampaigns.map((c) => (
                  <span
                    key={`${c.label}-${c.sublabel}`}
                    className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    <Sparkles size={12} className="text-[#FF3B30]" />
                    <span>{c.label}</span>
                    <span className="text-slate-400">({c.sublabel})</span>
                    <strong className="text-slate-900">{c.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* High-Intent Clicks */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              High-Intent Gym Actions
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              Direct leads clicking WhatsApp, Join Now, or Google Maps
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                  <MessageCircle size={17} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">WhatsApp Clicks</div>
                  <div className="text-[11px] text-slate-500">Direct chat inquiries</div>
                </div>
              </div>
              <div className="text-xl font-black text-emerald-700">
                {summary.whatsappClicks}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-red-50/70 border border-red-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FF3B30] text-white flex items-center justify-center">
                  <UserPlus size={17} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Join Now CTAs</div>
                  <div className="text-[11px] text-slate-500">Clicks to /join form</div>
                </div>
              </div>
              <div className="text-xl font-black text-[#FF3B30]">
                {summary.joinCtaClicks}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <MapPin size={17} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Google Maps Directions</div>
                  <div className="text-[11px] text-slate-500">Visitors checking gym location</div>
                </div>
              </div>
              <div className="text-xl font-black text-blue-700">
                {summary.mapsClicks}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Grid Row 2: Rough Cities/Countries + Pages & Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rough Locations */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Globe size={15} className="text-[#FF3B30]" /> Rough Cities &amp; Countries
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                Read silently from Netlify edge headers · No GPS or IP addresses saved
              </p>
            </div>
          </div>

          {summary.topLocations.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-2xl text-xs text-slate-400 font-medium">
              City/country stats appear automatically once visitors load the live Netlify site.
            </div>
          ) : (
            <div className="space-y-2.5">
              {summary.topLocations.map((loc) => (
                <div
                  key={loc.label}
                  className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <span className="font-bold text-slate-800">{loc.label}</span>
                  <span className="font-semibold text-slate-500">
                    {loc.count} ({loc.sharePct}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pages & Devices */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Devices &amp; Top Pages</h4>
            <p className="text-xs text-slate-500 font-medium">
              How visitors browse Vortex Fitness Club
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
              <Smartphone size={18} className="mx-auto text-[#FF3B30] mb-1" />
              <div className="text-lg font-black text-slate-900">
                {Math.round((summary.devices.mobile / totalDeviceSessions) * 100)}%
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Mobile ({summary.devices.mobile})
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
              <Monitor size={18} className="mx-auto text-slate-700 mb-1" />
              <div className="text-lg font-black text-slate-900">
                {Math.round((summary.devices.desktop / totalDeviceSessions) * 100)}%
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Desktop ({summary.devices.desktop})
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
              <Tablet size={18} className="mx-auto text-slate-500 mb-1" />
              <div className="text-lg font-black text-slate-900">
                {Math.round((summary.devices.tablet / totalDeviceSessions) * 100)}%
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Tablet ({summary.devices.tablet})
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Top Pages
            </p>
            {summary.topPages.length === 0 ? (
              <p className="text-xs text-slate-400">No page views yet.</p>
            ) : (
              summary.topPages.map((pg) => (
                <div
                  key={pg.path}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0"
                >
                  <code className="font-mono font-bold text-slate-800">{pg.path}</code>
                  <span className="text-slate-500 font-semibold">
                    {pg.uniqueVisits} visits · {pg.pageViews} views
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Marketing Link Builder (UTM Generator) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Link2 size={16} className="text-[#FF3B30]" /> Marketing Link Builder
            </h4>
            <p className="text-xs text-slate-500 font-medium">
              Create tagged links for Facebook ads, Instagram bio, or printed Banasree flyer QR codes.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {UTM_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setUtmSource(preset.source);
                  setUtmMedium(preset.medium);
                  setUtmCampaign(preset.campaign);
                }}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-red-50 hover:text-[#FF3B30] text-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Target Page
            </label>
            <select
              value={utmTarget}
              onChange={(e) => setUtmTarget(e.target.value as "/" | "/join")}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#FF3B30]"
            >
              <option value="/">Home Page (/)</option>
              <option value="/join">Join Form (/join)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Source (Required)
            </label>
            <input
              type="text"
              value={utmSource}
              onChange={(e) => setUtmSource(e.target.value)}
              placeholder="e.g. facebook, flyer_banasree"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#FF3B30]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Medium
            </label>
            <input
              type="text"
              value={utmMedium}
              onChange={(e) => setUtmMedium(e.target.value)}
              placeholder="e.g. paid_social, qr"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#FF3B30]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Campaign Name
            </label>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="e.g. summer_discount"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-[#FF3B30]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
          <code className="flex-1 text-xs font-mono text-slate-800 px-2 py-1 break-all">
            {generatedUtmUrl}
          </code>
          <button
            type="button"
            onClick={handleCopyUtm}
            className="inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-[#FF3B30] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer flex-shrink-0"
          >
            {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
            {copiedUrl ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>

      {/* Admin Controls: Exclude Own Browser + Clear Test Data */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={ignoreOwnBrowser}
            onChange={(e) => onToggleIgnoreOwnBrowser(e.target.checked)}
            className="w-4 h-4 accent-[#FF3B30] rounded cursor-pointer"
          />
          <div>
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-600" />
              Exclude my own visits on this browser
            </span>
            <span className="text-[11px] text-slate-500 block">
              Prevents your own admin checks from inflating visitor numbers (uncheck temporarily to test).
            </span>
          </div>
        </label>

        <button
          type="button"
          onClick={onClearAnalytics}
          disabled={isClearing || events.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Trash2 size={14} />
          {isClearing ? "Clearing..." : "Clear Analytics Data"}
        </button>
      </div>
    </div>
  );
}
