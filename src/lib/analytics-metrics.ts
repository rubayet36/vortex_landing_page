import { AnalyticsEvent, Registration } from "./supabase";

export type DateRangeKey = "today" | "7d" | "30d" | "all";

export interface RankedMetric {
  label: string;
  count: number;
  sharePct: number;
  sublabel?: string;
}

export interface DailyPoint {
  dateKey: string;
  label: string;
  uniqueVisits: number;
  pageViews: number;
}

export interface AnalyticsSummary {
  totalPageViews: number;
  uniqueVisits: number;
  whatsappClicks: number;
  joinCtaClicks: number;
  mapsClicks: number;
  totalIntentClicks: number;
  signupsCount: number;
  conversionRate: number;
  dailySeries: DailyPoint[];
  topSources: RankedMetric[];
  topCampaigns: RankedMetric[];
  topLocations: RankedMetric[];
  topPages: { path: string; pageViews: number; uniqueVisits: number }[];
  devices: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
}

export function getRangeStart(range: DateRangeKey, now = new Date()): Date | null {
  if (range === "all") return null;
  const start = new Date(now);
  if (range === "today") {
    start.setHours(0, 0, 0, 0);
    return start;
  }
  const days = range === "7d" ? 6 : 29;
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days);
  return start;
}

export function formatSourceLabel(
  utmSource: string | null,
  referrer: string | null
): string {
  const raw = (utmSource || "").trim().toLowerCase();
  if (raw) {
    if (raw === "fb" || raw === "facebook") return "Facebook";
    if (raw === "ig" || raw === "instagram") return "Instagram";
    if (raw === "wa" || raw === "whatsapp") return "WhatsApp";
    if (raw === "yt" || raw === "youtube") return "YouTube";
    if (raw === "gmb" || raw === "google_maps") return "Google Maps";
    return raw
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  const host = (referrer || "").trim().toLowerCase();
  if (!host) return "Direct / Typed Link";

  if (host.includes("facebook.com") || host === "fb.com" || host === "l.facebook.com") {
    return "Facebook";
  }
  if (host.includes("instagram.com")) return "Instagram";
  if (host.includes("google.")) return "Google Search";
  if (host.includes("youtube.com") || host === "youtu.be") return "YouTube";
  if (host.includes("tiktok.com")) return "TikTok";
  if (host.includes("linkedin.com")) return "LinkedIn";
  if (host === "t.co" || host.includes("twitter.com") || host.includes("x.com")) {
    return "X / Twitter";
  }
  if (host.includes("bing.com")) return "Bing Search";
  return host;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeAnalyticsSummary(
  events: AnalyticsEvent[],
  registrations: Registration[],
  range: DateRangeKey
): AnalyticsSummary {
  const now = new Date();
  const start = getRangeStart(range, now);
  const startMs = start ? start.getTime() : 0;

  const filteredEvents = start
    ? events.filter((e) => new Date(e.created_at).getTime() >= startMs)
    : events;

  const filteredRegistrations = start
    ? registrations.filter((r) => new Date(r.created_at).getTime() >= startMs)
    : registrations;

  const pageViews = filteredEvents.filter((e) => e.event_type === "page_view");
  const whatsappClicks = filteredEvents.filter(
    (e) => e.event_type === "whatsapp_click"
  ).length;
  const joinCtaClicks = filteredEvents.filter(
    (e) => e.event_type === "join_cta_click"
  ).length;
  const mapsClicks = filteredEvents.filter(
    (e) => e.event_type === "maps_click"
  ).length;
  const totalIntentClicks = whatsappClicks + joinCtaClicks + mapsClicks;

  const uniqueSessions = new Set<string>();
  const sourceSessions = new Map<string, Set<string>>();
  const campaignSessions = new Map<string, { source: string; sessions: Set<string> }>();
  const locationSessions = new Map<string, Set<string>>();
  const pageStats = new Map<string, { pageViews: number; sessions: Set<string> }>();
  const sessionDevice = new Map<string, "mobile" | "tablet" | "desktop">();

  for (const ev of pageViews) {
    uniqueSessions.add(ev.session_id);

    // First-seen device per session
    if (!sessionDevice.has(ev.session_id)) {
      sessionDevice.set(ev.session_id, ev.device_type || "desktop");
    }

    // Marketing source per session
    const sourceLabel = formatSourceLabel(ev.utm_source, ev.referrer);
    if (!sourceSessions.has(sourceLabel)) {
      sourceSessions.set(sourceLabel, new Set());
    }
    sourceSessions.get(sourceLabel)!.add(ev.session_id);

    // UTM Campaign
    if (ev.utm_campaign) {
      const key = `${ev.utm_campaign}__${sourceLabel}`;
      if (!campaignSessions.has(key)) {
        campaignSessions.set(key, { source: sourceLabel, sessions: new Set() });
      }
      campaignSessions.get(key)!.sessions.add(ev.session_id);
    }

    // Rough Location (City, Country)
    const locLabel =
      ev.city && ev.country
        ? `${ev.city}, ${ev.country}`
        : ev.country
        ? ev.country
        : ev.city
        ? ev.city
        : "Unknown / Local";
    if (!locationSessions.has(locLabel)) {
      locationSessions.set(locLabel, new Set());
    }
    locationSessions.get(locLabel)!.add(ev.session_id);

    // Page stats
    const cleanPath = ev.path || "/";
    if (!pageStats.has(cleanPath)) {
      pageStats.set(cleanPath, { pageViews: 0, sessions: new Set() });
    }
    const ps = pageStats.get(cleanPath)!;
    ps.pageViews += 1;
    ps.sessions.add(ev.session_id);
  }

  const uniqueVisits = uniqueSessions.size;
  const totalPageViews = pageViews.length;
  const signupsCount = filteredRegistrations.length;
  const conversionRate =
    uniqueVisits > 0 ? Math.min((signupsCount / uniqueVisits) * 100, 100) : 0;

  // Devices count by unique session
  const devices = { mobile: 0, desktop: 0, tablet: 0 };
  for (const dev of sessionDevice.values()) {
    if (dev === "mobile") devices.mobile += 1;
    else if (dev === "tablet") devices.tablet += 1;
    else devices.desktop += 1;
  }

  // Build Daily Series (7 days for today/7d, 14 days for 30d/all)
  const dayCount = range === "30d" || range === "all" ? 14 : 7;
  const dailyMap = new Map<string, { sessions: Set<string>; pageViews: number }>();
  const dailyKeys: { dateKey: string; label: string }[] = [];

  for (let i = dayCount - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    const label =
      dayCount <= 7
        ? d.toLocaleDateString("en-US", { weekday: "short" })
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    dailyKeys.push({ dateKey: key, label });
    dailyMap.set(key, { sessions: new Set(), pageViews: 0 });
  }

  // Always fill chart from full events list for those trailing days
  const allPageViews = events.filter((e) => e.event_type === "page_view");
  for (const ev of allPageViews) {
    const key = toLocalDateKey(new Date(ev.created_at));
    const bucket = dailyMap.get(key);
    if (bucket) {
      bucket.pageViews += 1;
      bucket.sessions.add(ev.session_id);
    }
  }

  const dailySeries: DailyPoint[] = dailyKeys.map(({ dateKey, label }) => {
    const bucket = dailyMap.get(dateKey)!;
    return {
      dateKey,
      label,
      uniqueVisits: bucket.sessions.size,
      pageViews: bucket.pageViews,
    };
  });

  const toRanked = (entries: [string, number][], denom: number): RankedMetric[] =>
    entries
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, count]) => ({
        label,
        count,
        sharePct: denom > 0 ? Math.round((count / denom) * 100) : 0,
      }));

  const topSources = toRanked(
    Array.from(sourceSessions.entries()).map(([label, s]) => [label, s.size]),
    uniqueVisits
  );

  const topCampaigns: RankedMetric[] = Array.from(campaignSessions.entries())
    .map(([key, val]) => {
      const campaignName = key.split("__")[0];
      return {
        label: campaignName
          .replace(/[_-]+/g, " ")
          .replace(/\b\w/g, (ch) => ch.toUpperCase()),
        sublabel: val.source,
        count: val.sessions.size,
        sharePct:
          uniqueVisits > 0 ? Math.round((val.sessions.size / uniqueVisits) * 100) : 0,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topLocations = toRanked(
    Array.from(locationSessions.entries()).map(([label, s]) => [label, s.size]),
    uniqueVisits
  );

  const topPages = Array.from(pageStats.entries())
    .map(([path, stat]) => ({
      path,
      pageViews: stat.pageViews,
      uniqueVisits: stat.sessions.size,
    }))
    .sort((a, b) => b.pageViews - a.pageViews)
    .slice(0, 6);

  return {
    totalPageViews,
    uniqueVisits,
    whatsappClicks,
    joinCtaClicks,
    mapsClicks,
    totalIntentClicks,
    signupsCount,
    conversionRate,
    dailySeries,
    topSources,
    topCampaigns,
    topLocations,
    topPages,
    devices,
  };
}
