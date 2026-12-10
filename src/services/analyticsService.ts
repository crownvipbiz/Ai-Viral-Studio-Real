import { STORAGE_PROVIDER, SUPABASE_CONFIG } from '../config/adminConfig';
import { getSupabaseClient } from '../lib/supabaseClient';

export type DeviceType = 'Mobile' | 'Tablet' | 'Desktop';
export type TrafficSource = 'Instagram' | 'Facebook' | 'TikTok' | 'Direct / Other';

export interface VisitorLeadRow {
  id?: string;
  session_id: string;
  traffic_source: TrafficSource | string;
  ip_country: string;
  ip_city: string | null;
  country?: string | null;
  city?: string | null;
  device_type: DeviceType;
  browser_os: string;
  whatsapp_clicked: boolean;
  gumroad_clicked: boolean;
  clicked_whatsapp?: boolean;
  clicked_gumroad?: boolean;
  created_at?: string;
  updated_at: string;
}

const STORAGE_KEYS = {
  localRows: 'ai_viral_studio_visitor_leads_v3',
  sessionId: 'ai_viral_studio_session_id',
  visitorCountry: 'ai_viral_studio_visitor_country',
  visitorCity: 'ai_viral_studio_visitor_city',
} as const;

const BROADCAST_CHANNEL_NAME = 'ai_viral_studio_visitor_leads_sync';

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Asia/Karachi': 'Pakistan',
  'Asia/Kolkata': 'India',
  'Asia/Calcutta': 'India',
  'Asia/Dubai': 'UAE',
  'Asia/Riyadh': 'Saudi Arabia',
  'Asia/Qatar': 'Qatar',
  'Asia/Kuwait': 'Kuwait',
  'Asia/Bahrain': 'Bahrain',
  'Asia/Muscat': 'Oman',
  'Asia/Dhaka': 'Bangladesh',
  'Asia/Colombo': 'Sri Lanka',
  'Asia/Kathmandu': 'Nepal',
  'Asia/Kuala_Lumpur': 'Malaysia',
  'Asia/Singapore': 'Singapore',
  'Asia/Jakarta': 'Indonesia',
  'Asia/Manila': 'Philippines',
  'Asia/Tokyo': 'Japan',
  'Asia/Tehran': 'Iran',
  'Asia/Baghdad': 'Iraq',
  'Asia/Amman': 'Jordan',
  'Asia/Kabul': 'Afghanistan',
  'Europe/London': 'United Kingdom',
  'Europe/Berlin': 'Germany',
  'Europe/Paris': 'France',
  'Europe/Rome': 'Italy',
  'Europe/Madrid': 'Spain',
  'Europe/Amsterdam': 'Netherlands',
  'Europe/Istanbul': 'Turkey',
  'Europe/Stockholm': 'Sweden',
  'Europe/Oslo': 'Norway',
  'Europe/Zurich': 'Switzerland',
  'America/New_York': 'United States',
  'America/Chicago': 'United States',
  'America/Denver': 'United States',
  'America/Los_Angeles': 'United States',
  'America/Phoenix': 'United States',
  'America/Toronto': 'Canada',
  'America/Vancouver': 'Canada',
  'Australia/Sydney': 'Australia',
  'Australia/Melbourne': 'Australia',
  'Australia/Perth': 'Australia',
  'Pacific/Auckland': 'New Zealand',
  'Africa/Cairo': 'Egypt',
  'Africa/Johannesburg': 'South Africa',
  'Africa/Lagos': 'Nigeria',
};

const LOCALE_REGION_TO_COUNTRY: Record<string, string> = {
  PK: 'Pakistan',
  IN: 'India',
  AE: 'UAE',
  SA: 'Saudi Arabia',
  GB: 'United Kingdom',
  UK: 'United Kingdom',
  US: 'United States',
  CA: 'Canada',
  QA: 'Qatar',
  OM: 'Oman',
  KW: 'Kuwait',
  BH: 'Bahrain',
  BD: 'Bangladesh',
  AU: 'Australia',
  DE: 'Germany',
  TR: 'Turkey',
  MY: 'Malaysia',
};

let inMemorySessionId: string | null = null;

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sess_${crypto.randomUUID()}`;
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.sessionId);
    if (existing) {
      inMemorySessionId = existing;
      return existing;
    }
    const created = inMemorySessionId || generateSessionId();
    inMemorySessionId = created;
    localStorage.setItem(STORAGE_KEYS.sessionId, created);
    return created;
  } catch {
    if (!inMemorySessionId) {
      inMemorySessionId = generateSessionId();
    }
    return inMemorySessionId;
  }
}

export function detectDeviceAndBrowser(): {
  device_type: DeviceType;
  browser_os: string;
} {
  if (typeof navigator === 'undefined') {
    return { device_type: 'Desktop', browser_os: 'Unknown / Browser' };
  }

  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;

  const isIPad =
    /iPad/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  const isIPhone = /iPhone|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isTabletUa =
    /Tablet|PlayBook|Silk/i.test(ua) || (isAndroid && !/Mobile/i.test(ua));

  let device_type: DeviceType = 'Desktop';
  if (isIPad || isTabletUa || (width >= 768 && width <= 1024 && maxTouchPoints > 1)) {
    device_type = 'Tablet';
  } else if (isIPhone || (isAndroid && /Mobile/i.test(ua)) || width < 768) {
    device_type = 'Mobile';
  }

  let os = 'Desktop OS';
  if (isIPhone) {
    os = 'iPhone';
  } else if (isIPad) {
    os = 'iPad';
  } else if (isAndroid) {
    os = 'Android';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
  } else if (/Mac OS X|Macintosh/i.test(ua)) {
    os = 'macOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  let browser = 'Browser';
  if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) {
    browser = 'TikTok In-App';
  } else if (/Instagram/i.test(ua)) {
    browser = 'Instagram In-App';
  } else if (/FBAN|FBAV|FB_IAB/i.test(ua)) {
    browser = 'Facebook In-App';
  } else if (/WhatsApp/i.test(ua)) {
    browser = 'WhatsApp';
  } else if (/SamsungBrowser/i.test(ua)) {
    browser = 'Samsung Internet';
  } else if (/EdgA|EdgiOS|Edg\//i.test(ua)) {
    browser = 'Edge';
  } else if (/OPR\/|Opera/i.test(ua)) {
    browser = 'Opera';
  } else if (/CriOS|Chrome/i.test(ua)) {
    browser = 'Chrome';
  } else if (/FxiOS|Firefox/i.test(ua)) {
    browser = 'Firefox';
  } else if (/Safari/i.test(ua)) {
    browser = 'Safari';
  }

  return {
    device_type,
    browser_os: `${os} / ${browser}`,
  };
}

export function normalizeTrafficSource(raw?: string | null): TrafficSource {
  const val = (raw || '').trim().toLowerCase();
  if (val.includes('instagram') || val === 'ig') return 'Instagram';
  if (val.includes('facebook') || val === 'fb') return 'Facebook';
  if (val.includes('tiktok') || val === 'tt') return 'TikTok';
  return 'Direct / Other';
}

export function detectTrafficSource(): TrafficSource {
  if (typeof window === 'undefined') return 'Direct / Other';

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource =
      params.get('utm_source') ||
      params.get('source') ||
      params.get('ref') ||
      '';

    const cleanUtm = utmSource.trim().toLowerCase();
    if (cleanUtm) {
      if (cleanUtm.includes('instagram') || cleanUtm === 'ig') return 'Instagram';
      if (cleanUtm.includes('facebook') || cleanUtm === 'fb') return 'Facebook';
      if (cleanUtm.includes('tiktok') || cleanUtm === 'tt') return 'TikTok';
    }

    // Check explicit social query params before referrer/UA
    if (params.has('igshid')) return 'Instagram';
    if (params.has('ttclid')) return 'TikTok';

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    if (/Instagram/i.test(ua)) return 'Instagram';
    if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return 'TikTok';
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';

    if (params.has('fbclid')) return 'Facebook';
  } catch {
    // Ignore URL parsing issues
  }

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return 'TikTok';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';

  try {
    const ref = document.referrer || '';
    if (ref) {
      const host = new URL(ref).hostname.toLowerCase();
      if (host.includes('instagram.com') || host.includes('instagr.am')) {
        return 'Instagram';
      }
      if (
        host.includes('facebook.com') ||
        host.includes('fb.com') ||
        host.includes('fb.me')
      ) {
        return 'Facebook';
      }
      if (host.includes('tiktok.com')) {
        return 'TikTok';
      }
    }
  } catch {
    // Ignore invalid referrer URLs
  }

  return 'Direct / Other';
}

export function detectVisitorCountryFallback(): string {
  try {
    const savedCountry = localStorage.getItem(STORAGE_KEYS.visitorCountry);
    if (savedCountry && savedCountry.trim()) {
      return savedCountry.trim();
    }

    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return TIMEZONE_TO_COUNTRY[tz];
    }

    const lang = navigator.language || '';
    const region = lang.split('-')[1]?.toUpperCase();
    if (region && LOCALE_REGION_TO_COUNTRY[region]) {
      return LOCALE_REGION_TO_COUNTRY[region];
    }
  } catch {
    // Ignore browser privacy restrictions
  }
  return 'Unknown';
}

function getCachedCityFallback(): string | null {
  try {
    const savedCity = localStorage.getItem(STORAGE_KEYS.visitorCity);
    return savedCity && savedCity.trim() ? savedCity.trim() : null;
  } catch {
    return null;
  }
}

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 2500,
): Promise<T | null> {
  if (typeof fetch !== 'function') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveIpGeo(): Promise<{
  country: string;
  city: string | null;
} | null> {
  // Primary IP geolocation: ipapi.co
  const primary = await fetchJsonWithTimeout<{
    error?: boolean;
    country_name?: string;
    city?: string;
  }>('https://ipapi.co/json/', 2600);

  if (primary && !primary.error && primary.country_name?.trim()) {
    return {
      country: primary.country_name.trim(),
      city: primary.city?.trim() || null,
    };
  }

  // Secondary IP geolocation fallback: ipwho.is
  const secondary = await fetchJsonWithTimeout<{
    success?: boolean;
    country?: string;
    city?: string;
  }>('https://ipwho.is/?fields=success,country,city', 2600);

  if (secondary && secondary.success && secondary.country?.trim()) {
    return {
      country: secondary.country.trim(),
      city: secondary.city?.trim() || null,
    };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Row Normalization Helpers (compatible with both ip_* and legacy columns)
// ---------------------------------------------------------------------------

export function getRowCountry(row: VisitorLeadRow): string {
  return row.ip_country?.trim() || row.country?.trim() || 'Unknown';
}

export function getRowCity(row: VisitorLeadRow): string | null {
  return row.ip_city?.trim() || row.city?.trim() || null;
}

export function getRowWhatsAppClicked(row: VisitorLeadRow): boolean {
  return Boolean(row.whatsapp_clicked ?? row.clicked_whatsapp);
}

export function getRowGumroadClicked(row: VisitorLeadRow): boolean {
  return Boolean(row.gumroad_clicked ?? row.clicked_gumroad);
}

export function getRowTrafficSource(row: VisitorLeadRow): TrafficSource {
  return normalizeTrafficSource(row.traffic_source);
}

// ---------------------------------------------------------------------------
// Local Storage Mirror (fast fallback + instant same-browser sync)
// ---------------------------------------------------------------------------

function loadLocalRows(): VisitorLeadRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.localRows);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VisitorLeadRow[]) : [];
  } catch {
    return [];
  }
}

function persistLocalMirror(rows: VisitorLeadRow[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.localRows, JSON.stringify(rows));
  } catch {
    // Ignore storage quota restrictions
  }
}

function saveLocalRows(rows: VisitorLeadRow[]) {
  persistLocalMirror(rows);
  notifyLocalListeners(rows);
}

function upsertLocalRow(
  sessionId: string,
  updater: (existing: VisitorLeadRow | null) => VisitorLeadRow,
): VisitorLeadRow {
  const rows = loadLocalRows();
  const index = rows.findIndex((r) => r.session_id === sessionId);
  const existing = index >= 0 ? rows[index] : null;
  const nextRow = updater(existing);

  const nextRows =
    index >= 0
      ? rows.map((r, i) => (i === index ? nextRow : r))
      : [nextRow, ...rows];

  nextRows.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );
  saveLocalRows(nextRows);
  return nextRow;
}

const localListeners = new Set<(rows: VisitorLeadRow[]) => void>();
let broadcastChannel: BroadcastChannel | null = null;

function ensureBroadcastChannel() {
  if (
    broadcastChannel ||
    typeof window === 'undefined' ||
    !('BroadcastChannel' in window)
  ) {
    return;
  }
  try {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    broadcastChannel.onmessage = () => {
      const fresh = loadLocalRows();
      localListeners.forEach((cb) => cb(fresh));
    };
  } catch {
    broadcastChannel = null;
  }
}

function notifyLocalListeners(rows: VisitorLeadRow[]) {
  localListeners.forEach((cb) => cb(rows));
  try {
    ensureBroadcastChannel();
    broadcastChannel?.postMessage({ type: 'VISITS_UPDATED' });
  } catch {
    // Ignore BroadcastChannel errors
  }
}

// ---------------------------------------------------------------------------
// Public Anonymous Visit & Click Tracking API (Supabase + Local Cache)
// ---------------------------------------------------------------------------

export async function recordInitialVisit(): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const initialCountry = detectVisitorCountryFallback();
  const initialCity = getCachedCityFallback();
  const now = new Date().toISOString();

  // 1. Update local cache immediately
  upsertLocalRow(sessionId, (existing) => {
    if (existing) {
      return {
        ...existing,
        device_type: existing.device_type || device_type,
        browser_os: existing.browser_os || browser_os,
        traffic_source:
          existing.traffic_source && existing.traffic_source !== 'Direct / Other'
            ? existing.traffic_source
            : traffic_source,
      };
    }
    return {
      session_id: sessionId,
      traffic_source,
      ip_country: initialCountry,
      ip_city: initialCity,
      country: initialCountry,
      city: initialCity,
      device_type,
      browser_os,
      whatsapp_clicked: false,
      gumroad_clicked: false,
      clicked_whatsapp: false,
      clicked_gumroad: false,
      created_at: now,
      updated_at: now,
    };
  });

  // 2. Sync anonymous session row to Supabase (ignoreDuplicates preserves click flags)
  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (supabase) {
    try {
      const { error } = await supabase.from(SUPABASE_CONFIG.tableName).upsert(
        {
          session_id: sessionId,
          traffic_source,
          ip_country: initialCountry,
          ip_city: initialCity,
          country: initialCountry,
          city: initialCity,
          device_type,
          browser_os,
          whatsapp_clicked: false,
          gumroad_clicked: false,
          clicked_whatsapp: false,
          clicked_gumroad: false,
          updated_at: now,
        },
        {
          onConflict: 'session_id',
          ignoreDuplicates: true,
        },
      );
      if (error) {
        console.error('[analytics] recordInitialVisit upsert failed:', error.message);
      }
    } catch (err) {
      console.error('[analytics] recordInitialVisit exception:', err);
    }
  }

  // 3. Resolve exact IP-based Country & City asynchronously
  const geo = await resolveIpGeo();
  if (!geo) return;

  try {
    localStorage.setItem(STORAGE_KEYS.visitorCountry, geo.country);
    if (geo.city) {
      localStorage.setItem(STORAGE_KEYS.visitorCity, geo.city);
    }
  } catch {
    // Ignore storage restriction
  }

  const refinedAt = new Date().toISOString();
  upsertLocalRow(sessionId, (existing) =>
    existing
      ? {
          ...existing,
          ip_country: geo.country,
          ip_city: geo.city ?? existing.ip_city,
          country: geo.country,
          city: geo.city ?? existing.city,
          updated_at: refinedAt,
        }
      : {
          session_id: sessionId,
          traffic_source,
          ip_country: geo.country,
          ip_city: geo.city,
          country: geo.country,
          city: geo.city,
          device_type,
          browser_os,
          whatsapp_clicked: false,
          gumroad_clicked: false,
          clicked_whatsapp: false,
          clicked_gumroad: false,
          created_at: now,
          updated_at: refinedAt,
        },
  );

  if (supabase) {
    try {
      const { error } = await supabase
        .from(SUPABASE_CONFIG.tableName)
        .update({
          ip_country: geo.country,
          ip_city: geo.city,
          country: geo.country,
          city: geo.city,
          updated_at: refinedAt,
        })
        .eq('session_id', sessionId);
      if (error) {
        console.error('[analytics] IP geo update failed:', error.message);
      }
    } catch (err) {
      console.error('[analytics] IP geo update exception:', err);
    }
  }
}

export async function trackWhatsAppClick(): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const fallbackCountry = detectVisitorCountryFallback();
  const fallbackCity = getCachedCityFallback();
  const now = new Date().toISOString();

  const row = upsertLocalRow(sessionId, (existing) => {
    const country = existing ? getRowCountry(existing) : fallbackCountry;
    const city = existing ? getRowCity(existing) : fallbackCity;
    const gumroad = existing ? getRowGumroadClicked(existing) : false;

    return {
      session_id: sessionId,
      traffic_source: existing?.traffic_source || traffic_source,
      ip_country: country,
      ip_city: city,
      country,
      city,
      device_type: existing?.device_type || device_type,
      browser_os: existing?.browser_os || browser_os,
      whatsapp_clicked: true,
      gumroad_clicked: gumroad,
      clicked_whatsapp: true,
      clicked_gumroad: gumroad,
      created_at: existing?.created_at || now,
      updated_at: now,
    };
  });

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (!supabase) return;

  const country = getRowCountry(row);
  const city = getRowCity(row);

  const payload: Record<string, unknown> = {
    session_id: sessionId,
    traffic_source: row.traffic_source,
    ip_country: country,
    ip_city: city,
    country,
    city,
    device_type: row.device_type,
    browser_os: row.browser_os,
    whatsapp_clicked: true,
    clicked_whatsapp: true,
    updated_at: now,
  };
  if (getRowGumroadClicked(row)) {
    payload.gumroad_clicked = true;
    payload.clicked_gumroad = true;
  }

  try {
    const { error } = await supabase
      .from(SUPABASE_CONFIG.tableName)
      .upsert(payload, { onConflict: 'session_id' });
    if (error) {
      console.error('[analytics] trackWhatsAppClick upsert failed:', error.message);
    }
  } catch (err) {
    console.error('[analytics] trackWhatsAppClick exception:', err);
  }
}

export async function trackGumroadClick(): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const fallbackCountry = detectVisitorCountryFallback();
  const fallbackCity = getCachedCityFallback();
  const now = new Date().toISOString();

  const row = upsertLocalRow(sessionId, (existing) => {
    const country = existing ? getRowCountry(existing) : fallbackCountry;
    const city = existing ? getRowCity(existing) : fallbackCity;
    const whatsapp = existing ? getRowWhatsAppClicked(existing) : false;

    return {
      session_id: sessionId,
      traffic_source: existing?.traffic_source || traffic_source,
      ip_country: country,
      ip_city: city,
      country,
      city,
      device_type: existing?.device_type || device_type,
      browser_os: existing?.browser_os || browser_os,
      whatsapp_clicked: whatsapp,
      gumroad_clicked: true,
      clicked_whatsapp: whatsapp,
      clicked_gumroad: true,
      created_at: existing?.created_at || now,
      updated_at: now,
    };
  });

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (!supabase) return;

  const country = getRowCountry(row);
  const city = getRowCity(row);

  const payload: Record<string, unknown> = {
    session_id: sessionId,
    traffic_source: row.traffic_source,
    ip_country: country,
    ip_city: city,
    country,
    city,
    device_type: row.device_type,
    browser_os: row.browser_os,
    gumroad_clicked: true,
    clicked_gumroad: true,
    updated_at: now,
  };
  if (getRowWhatsAppClicked(row)) {
    payload.whatsapp_clicked = true;
    payload.clicked_whatsapp = true;
  }

  try {
    const { error } = await supabase
      .from(SUPABASE_CONFIG.tableName)
      .upsert(payload, { onConflict: 'session_id' });
    if (error) {
      console.error('[analytics] trackGumroadClick upsert failed:', error.message);
    }
  } catch (err) {
    console.error('[analytics] trackGumroadClick exception:', err);
  }
}

// ---------------------------------------------------------------------------
// Admin Dashboard Fetch & Realtime Subscription
// ---------------------------------------------------------------------------

export interface FetchLeadsResult {
  rows: VisitorLeadRow[];
  source: 'supabase' | 'local';
  errorMessage?: string;
}

export async function fetchVisitorLeads(): Promise<FetchLeadsResult> {
  const localRows = loadLocalRows();
  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;

  if (!supabase) {
    return { rows: localRows, source: 'local' };
  }

  try {
    const { data, error } = await supabase
      .from(SUPABASE_CONFIG.tableName)
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1000);

    if (error) {
      console.error('[analytics] fetchVisitorLeads failed:', error.message);
      return {
        rows: localRows,
        source: 'local',
        errorMessage: error.message,
      };
    }

    const remoteRows = (Array.isArray(data) ? data : []) as VisitorLeadRow[];
    // Persist cache quietly without triggering localListeners (prevents refresh loop)
    persistLocalMirror(remoteRows);

    return {
      rows: remoteRows,
      source: 'supabase',
    };
  } catch (err) {
    console.error('[analytics] fetchVisitorLeads exception:', err);
    return {
      rows: localRows,
      source: 'local',
      errorMessage: err instanceof Error ? err.message : 'Unable to reach Supabase',
    };
  }
}

export async function resetAllVisitorLeads(): Promise<{
  success: boolean;
  errorMessage?: string;
}> {
  let errorMessage: string | undefined;

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (supabase) {
    try {
      const { error } = await supabase
        .from(SUPABASE_CONFIG.tableName)
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) {
        errorMessage = error.message;
      }
    } catch (err) {
      errorMessage =
        err instanceof Error ? err.message : 'Failed to clear Supabase records';
    }
  }

  inMemorySessionId = null;

  try {
    localStorage.removeItem(STORAGE_KEYS.localRows);
    localStorage.removeItem(STORAGE_KEYS.visitorCountry);
    localStorage.removeItem(STORAGE_KEYS.visitorCity);
    localStorage.removeItem(STORAGE_KEYS.sessionId);
  } catch {
    // Ignore storage errors
  }

  saveLocalRows([]);

  return {
    success: !errorMessage,
    errorMessage,
  };
}

export function subscribeToVisitorLeads(
  onUpdate: (reason: 'realtime' | 'local') => void,
): () => void {
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  const emitDebounced = (reason: 'realtime' | 'local') => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      onUpdate(reason);
    }, 250);
  };

  const localCb = () => emitDebounced('local');
  localListeners.add(localCb);
  ensureBroadcastChannel();

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.localRows) {
      emitDebounced('local');
    }
  };
  window.addEventListener('storage', onStorage);

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  const channel = supabase
    ? supabase
        .channel(`realtime_${SUPABASE_CONFIG.tableName}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: SUPABASE_CONFIG.tableName,
          },
          () => {
            emitDebounced('realtime');
          },
        )
        .subscribe()
    : null;

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    localListeners.delete(localCb);
    window.removeEventListener('storage', onStorage);
    if (supabase && channel) {
      supabase.removeChannel(channel);
    }
  };
}

export interface TrafficSourceStat {
  source: TrafficSource;
  visits: number;
  whatsappClicks: number;
  gumroadClicks: number;
  sharePercent: number;
}

export interface AnalyticsSummary {
  totalVisits: number;
  instagramVisits: number;
  facebookVisits: number;
  tiktokVisits: number;
  directOtherVisits: number;
  whatsappBuyClicks: number;
  gumroadBuyClicks: number;
  conversionRate: number;
  trafficSourceBreakdown: TrafficSourceStat[];
  countryBreakdown: Array<{
    country: string;
    visits: number;
    whatsappClicks: number;
    gumroadClicks: number;
    cities: Array<{ city: string; count: number }>;
  }>;
}

const ORDERED_SOURCES: TrafficSource[] = [
  'Instagram',
  'Facebook',
  'TikTok',
  'Direct / Other',
];

export function computeAnalyticsSummary(rows: VisitorLeadRow[]): AnalyticsSummary {
  const totalVisits = rows.length;
  const whatsappBuyClicks = rows.filter(getRowWhatsAppClicked).length;
  const gumroadBuyClicks = rows.filter(getRowGumroadClicked).length;
  const totalBuyClicks = rows.filter(
    (r) => getRowWhatsAppClicked(r) || getRowGumroadClicked(r),
  ).length;

  const conversionRate =
    totalVisits > 0 ? (totalBuyClicks / totalVisits) * 100 : 0;

  const sourceBuckets = new Map<
    TrafficSource,
    { visits: number; whatsappClicks: number; gumroadClicks: number }
  >(
    ORDERED_SOURCES.map((source) => [
      source,
      { visits: 0, whatsappClicks: 0, gumroadClicks: 0 },
    ]),
  );

  const countryMap = new Map<
    string,
    {
      country: string;
      visits: number;
      whatsappClicks: number;
      gumroadClicks: number;
      cityCounts: Map<string, number>;
    }
  >();

  for (const row of rows) {
    const waClicked = getRowWhatsAppClicked(row);
    const gumroadClicked = getRowGumroadClicked(row);
    const source = getRowTrafficSource(row);

    const bucket = sourceBuckets.get(source)!;
    bucket.visits += 1;
    if (waClicked) bucket.whatsappClicks += 1;
    if (gumroadClicked) bucket.gumroadClicks += 1;

    const countryName = getRowCountry(row);
    let entry = countryMap.get(countryName);
    if (!entry) {
      entry = {
        country: countryName,
        visits: 0,
        whatsappClicks: 0,
        gumroadClicks: 0,
        cityCounts: new Map(),
      };
      countryMap.set(countryName, entry);
    }

    entry.visits += 1;
    if (waClicked) entry.whatsappClicks += 1;
    if (gumroadClicked) entry.gumroadClicks += 1;

    const cityName = getRowCity(row);
    if (cityName) {
      entry.cityCounts.set(cityName, (entry.cityCounts.get(cityName) || 0) + 1);
    }
  }

  const trafficSourceBreakdown: TrafficSourceStat[] = ORDERED_SOURCES.map(
    (source) => {
      const stats = sourceBuckets.get(source)!;
      return {
        source,
        visits: stats.visits,
        whatsappClicks: stats.whatsappClicks,
        gumroadClicks: stats.gumroadClicks,
        sharePercent:
          totalVisits > 0 ? Math.round((stats.visits / totalVisits) * 100) : 0,
      };
    },
  );

  const countryBreakdown = Array.from(countryMap.values())
    .map((item) => ({
      country: item.country,
      visits: item.visits,
      whatsappClicks: item.whatsappClicks,
      gumroadClicks: item.gumroadClicks,
      cities: Array.from(item.cityCounts.entries())
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.visits - a.visits);

  return {
    totalVisits,
    instagramVisits: sourceBuckets.get('Instagram')!.visits,
    facebookVisits: sourceBuckets.get('Facebook')!.visits,
    tiktokVisits: sourceBuckets.get('TikTok')!.visits,
    directOtherVisits: sourceBuckets.get('Direct / Other')!.visits,
    whatsappBuyClicks,
    gumroadBuyClicks,
    conversionRate,
    trafficSourceBreakdown,
    countryBreakdown,
  };
}
