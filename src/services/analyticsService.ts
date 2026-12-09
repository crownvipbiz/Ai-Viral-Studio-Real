import { STORAGE_PROVIDER, SUPABASE_CONFIG } from '../config/adminConfig';
import { getSupabaseClient } from '../lib/supabaseClient';

export type DeviceType = 'Mobile' | 'Tablet' | 'Desktop';

export interface VisitorLeadRow {
  id?: string;
  session_id: string;
  full_name: string | null;
  country: string;
  city: string | null;
  whatsapp_number: string | null;
  device_type: DeviceType;
  browser_os: string;
  traffic_source: string;
  clicked_whatsapp: boolean;
  clicked_gumroad: boolean;
  created_at?: string;
  updated_at: string;
}

export interface CountryOption {
  name: string;
  dialCode: string;
  popular?: boolean;
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  // Popular countries pinned at top
  { name: 'Pakistan', dialCode: '+92', popular: true },
  { name: 'India', dialCode: '+91', popular: true },
  { name: 'UAE', dialCode: '+971', popular: true },
  { name: 'Saudi Arabia', dialCode: '+966', popular: true },
  { name: 'United Kingdom', dialCode: '+44', popular: true },
  { name: 'United States', dialCode: '+1', popular: true },
  { name: 'Canada', dialCode: '+1', popular: true },
  { name: 'Qatar', dialCode: '+974', popular: true },
  // Additional global countries
  { name: 'Afghanistan', dialCode: '+93' },
  { name: 'Australia', dialCode: '+61' },
  { name: 'Bahrain', dialCode: '+973' },
  { name: 'Bangladesh', dialCode: '+880' },
  { name: 'Egypt', dialCode: '+20' },
  { name: 'France', dialCode: '+33' },
  { name: 'Germany', dialCode: '+49' },
  { name: 'Indonesia', dialCode: '+62' },
  { name: 'Iran', dialCode: '+98' },
  { name: 'Iraq', dialCode: '+964' },
  { name: 'Italy', dialCode: '+39' },
  { name: 'Japan', dialCode: '+81' },
  { name: 'Jordan', dialCode: '+962' },
  { name: 'Kuwait', dialCode: '+965' },
  { name: 'Malaysia', dialCode: '+60' },
  { name: 'Nepal', dialCode: '+977' },
  { name: 'Netherlands', dialCode: '+31' },
  { name: 'New Zealand', dialCode: '+64' },
  { name: 'Nigeria', dialCode: '+234' },
  { name: 'Norway', dialCode: '+47' },
  { name: 'Oman', dialCode: '+968' },
  { name: 'Philippines', dialCode: '+63' },
  { name: 'Singapore', dialCode: '+65' },
  { name: 'South Africa', dialCode: '+27' },
  { name: 'Spain', dialCode: '+34' },
  { name: 'Sri Lanka', dialCode: '+94' },
  { name: 'Sweden', dialCode: '+46' },
  { name: 'Switzerland', dialCode: '+41' },
  { name: 'Turkey', dialCode: '+90' },
];

const STORAGE_KEYS = {
  localRows: 'ai_viral_studio_visitor_leads_v2',
  sessionId: 'ai_viral_studio_session_id',
  leadSubmittedLocal: 'ai_viral_studio_lead_submitted',
  leadSubmittedSession: 'ai_viral_studio_lead_submitted_session',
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
let inMemoryLeadSubmitted = false;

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

export function hasVisitorSubmittedLead(): boolean {
  if (inMemoryLeadSubmitted) return true;
  try {
    const inLocal = localStorage.getItem(STORAGE_KEYS.leadSubmittedLocal) === 'true';
    const inSession = sessionStorage.getItem(STORAGE_KEYS.leadSubmittedSession) === 'true';
    if (inLocal || inSession) {
      inMemoryLeadSubmitted = true;
      return true;
    }
    return false;
  } catch {
    return inMemoryLeadSubmitted;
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
  const isTabletUa = /Tablet|PlayBook|Silk/i.test(ua) || (isAndroid && !/Mobile/i.test(ua));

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

export function detectTrafficSource(): string {
  if (typeof window === 'undefined') return 'Direct';

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource =
      params.get('utm_source') ||
      params.get('source') ||
      params.get('ref') ||
      '';

    const cleanUtm = utmSource.trim().toLowerCase();
    if (cleanUtm) {
      if (cleanUtm.includes('tiktok') || cleanUtm === 'tt') return 'TikTok';
      if (cleanUtm.includes('instagram') || cleanUtm === 'ig') return 'Instagram';
      if (cleanUtm.includes('facebook') || cleanUtm === 'fb') return 'Facebook';
      if (cleanUtm.includes('youtube') || cleanUtm === 'yt') return 'YouTube';
      if (cleanUtm.includes('whatsapp') || cleanUtm === 'wa') return 'WhatsApp';
      if (cleanUtm.includes('google')) return 'Google';
      return utmSource.trim().charAt(0).toUpperCase() + utmSource.trim().slice(1);
    }

    if (params.has('ttclid')) return 'TikTok';
    if (params.has('igshid')) return 'Instagram';
    if (params.has('fbclid')) return 'Facebook';
    if (params.has('gclid')) return 'Google';
  } catch {
    // Ignore URL parsing issues
  }

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return 'TikTok';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';

  try {
    const ref = document.referrer || '';
    if (ref) {
      const host = new URL(ref).hostname.toLowerCase();
      if (host.includes('tiktok.com')) return 'TikTok';
      if (host.includes('instagram.com')) return 'Instagram';
      if (host.includes('facebook.com') || host.includes('fb.com')) return 'Facebook';
      if (host.includes('youtube.com') || host.includes('youtu.be')) return 'YouTube';
      if (host.includes('google.')) return 'Google';
      if (host.includes('whatsapp.com')) return 'WhatsApp';
      if (host.includes('t.co') || host.includes('twitter.com') || host.includes('x.com')) {
        return 'X / Twitter';
      }
      if (host && host !== window.location.hostname.toLowerCase()) {
        return host.replace(/^www\./, '');
      }
    }
  } catch {
    // Ignore invalid referrer URLs
  }

  return 'Direct';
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

async function resolveCountryByIpFallback(): Promise<string | null> {
  if (typeof fetch !== 'function') return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch('https://ipwho.is/?fields=success,country', {
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { success?: boolean; country?: string };
    if (data.success && data.country && data.country.trim()) {
      return data.country.trim();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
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
    broadcastChannel?.postMessage({ type: 'LEADS_UPDATED' });
  } catch {
    // Ignore BroadcastChannel errors
  }
}

// ---------------------------------------------------------------------------
// Public Tracking API (Supabase + Local Cache)
// ---------------------------------------------------------------------------

export async function recordInitialVisit(): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const country = detectVisitorCountryFallback();
  const now = new Date().toISOString();

  // 1. Update local mirror (never overwrite submitted details on reload)
  upsertLocalRow(sessionId, (existing) => {
    if (existing) {
      return {
        ...existing,
        device_type: existing.device_type || device_type,
        browser_os: existing.browser_os || browser_os,
        traffic_source: existing.traffic_source || traffic_source,
      };
    }
    return {
      session_id: sessionId,
      full_name: null,
      country,
      city: null,
      whatsapp_number: null,
      device_type,
      browser_os,
      traffic_source,
      clicked_whatsapp: false,
      clicked_gumroad: false,
      created_at: now,
      updated_at: now,
    };
  });

  // 2. Sync initial session row to Supabase (ignoreDuplicates keeps existing lead fields untouched)
  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (supabase) {
    try {
      const { error } = await supabase.from(SUPABASE_CONFIG.tableName).upsert(
        {
          session_id: sessionId,
          country,
          device_type,
          browser_os,
          traffic_source,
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

  // 3. Lightweight IP country refinement if lead form hasn't been submitted yet
  if (!hasVisitorSubmittedLead()) {
    const ipCountry = await resolveCountryByIpFallback();
    if (ipCountry && !hasVisitorSubmittedLead()) {
      upsertLocalRow(sessionId, (existing) =>
        existing
          ? {
              ...existing,
              country: existing.whatsapp_number ? existing.country : ipCountry,
              updated_at: new Date().toISOString(),
            }
          : {
              session_id: sessionId,
              full_name: null,
              country: ipCountry,
              city: null,
              whatsapp_number: null,
              device_type,
              browser_os,
              traffic_source,
              clicked_whatsapp: false,
              clicked_gumroad: false,
              created_at: now,
              updated_at: new Date().toISOString(),
            },
      );

      if (supabase) {
        try {
          await supabase
            .from(SUPABASE_CONFIG.tableName)
            .update({
              country: ipCountry,
              updated_at: new Date().toISOString(),
            })
            .eq('session_id', sessionId)
            .is('whatsapp_number', null);
        } catch {
          // Ignore silent IP refinement failure
        }
      }
    }
  }
}

export async function submitVisitorLead(params: {
  fullName: string;
  country: string;
  city: string;
  whatsappNumber: string;
}): Promise<VisitorLeadRow> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const now = new Date().toISOString();

  const cleanName = params.fullName.trim();
  const cleanCountry = params.country.trim();
  const cleanCity = params.city.trim();
  const cleanPhone = params.whatsappNumber.trim();

  inMemoryLeadSubmitted = true;
  try {
    localStorage.setItem(STORAGE_KEYS.leadSubmittedLocal, 'true');
    sessionStorage.setItem(STORAGE_KEYS.leadSubmittedSession, 'true');
    localStorage.setItem(STORAGE_KEYS.visitorCountry, cleanCountry);
    localStorage.setItem(STORAGE_KEYS.visitorCity, cleanCity);
  } catch {
    // Ignore storage restriction
  }

  const savedRow = upsertLocalRow(sessionId, (existing) => ({
    session_id: sessionId,
    full_name: cleanName,
    country: cleanCountry,
    city: cleanCity,
    whatsapp_number: cleanPhone,
    device_type: existing?.device_type || device_type,
    browser_os: existing?.browser_os || browser_os,
    traffic_source: existing?.traffic_source || traffic_source,
    clicked_whatsapp: existing?.clicked_whatsapp ?? false,
    clicked_gumroad: existing?.clicked_gumroad ?? false,
    created_at: existing?.created_at || now,
    updated_at: now,
  }));

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (supabase) {
    try {
      const { error } = await supabase.from(SUPABASE_CONFIG.tableName).upsert(
        {
          session_id: sessionId,
          full_name: cleanName,
          country: cleanCountry,
          city: cleanCity,
          whatsapp_number: cleanPhone,
          device_type: savedRow.device_type,
          browser_os: savedRow.browser_os,
          traffic_source: savedRow.traffic_source,
          clicked_whatsapp: savedRow.clicked_whatsapp,
          clicked_gumroad: savedRow.clicked_gumroad,
          updated_at: now,
        },
        { onConflict: 'session_id' },
      );
      if (error) {
        console.error('[analytics] submitVisitorLead upsert failed:', error.message);
      }
    } catch (err) {
      console.error('[analytics] submitVisitorLead exception:', err);
    }
  }

  return savedRow;
}

export async function trackWhatsAppClick(): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const fallbackCountry = detectVisitorCountryFallback();
  const now = new Date().toISOString();

  const row = upsertLocalRow(sessionId, (existing) => ({
    session_id: sessionId,
    full_name: existing?.full_name ?? null,
    country: existing?.country || fallbackCountry,
    city: existing?.city ?? null,
    whatsapp_number: existing?.whatsapp_number ?? null,
    device_type: existing?.device_type || device_type,
    browser_os: existing?.browser_os || browser_os,
    traffic_source: existing?.traffic_source || traffic_source,
    clicked_whatsapp: true,
    clicked_gumroad: existing?.clicked_gumroad ?? false,
    created_at: existing?.created_at || now,
    updated_at: now,
  }));

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (!supabase) return;

  const payload: Record<string, unknown> = {
    session_id: sessionId,
    country: row.country,
    device_type: row.device_type,
    browser_os: row.browser_os,
    traffic_source: row.traffic_source,
    clicked_whatsapp: true,
    updated_at: now,
  };
  if (row.full_name) payload.full_name = row.full_name;
  if (row.city) payload.city = row.city;
  if (row.whatsapp_number) payload.whatsapp_number = row.whatsapp_number;
  if (row.clicked_gumroad) payload.clicked_gumroad = true;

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

export async function trackGumroadClick(optionalCountry?: string): Promise<void> {
  const sessionId = getOrCreateSessionId();
  const { device_type, browser_os } = detectDeviceAndBrowser();
  const traffic_source = detectTrafficSource();
  const fallbackCountry = optionalCountry?.trim() || detectVisitorCountryFallback();
  const now = new Date().toISOString();

  const row = upsertLocalRow(sessionId, (existing) => ({
    session_id: sessionId,
    full_name: existing?.full_name ?? null,
    country: existing?.country || fallbackCountry,
    city: existing?.city ?? null,
    whatsapp_number: existing?.whatsapp_number ?? null,
    device_type: existing?.device_type || device_type,
    browser_os: existing?.browser_os || browser_os,
    traffic_source: existing?.traffic_source || traffic_source,
    clicked_whatsapp: existing?.clicked_whatsapp ?? false,
    clicked_gumroad: true,
    created_at: existing?.created_at || now,
    updated_at: now,
  }));

  const supabase = STORAGE_PROVIDER === 'supabase' ? getSupabaseClient() : null;
  if (!supabase) return;

  const payload: Record<string, unknown> = {
    session_id: sessionId,
    country: row.country,
    device_type: row.device_type,
    browser_os: row.browser_os,
    traffic_source: row.traffic_source,
    clicked_gumroad: true,
    updated_at: now,
  };
  if (row.full_name) payload.full_name = row.full_name;
  if (row.city) payload.city = row.city;
  if (row.whatsapp_number) payload.whatsapp_number = row.whatsapp_number;
  if (row.clicked_whatsapp) payload.clicked_whatsapp = true;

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
  inMemoryLeadSubmitted = false;

  try {
    localStorage.removeItem(STORAGE_KEYS.localRows);
    localStorage.removeItem(STORAGE_KEYS.visitorCountry);
    localStorage.removeItem(STORAGE_KEYS.visitorCity);
    localStorage.removeItem(STORAGE_KEYS.sessionId);
    localStorage.removeItem(STORAGE_KEYS.leadSubmittedLocal);
    sessionStorage.removeItem(STORAGE_KEYS.leadSubmittedSession);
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

export interface AnalyticsSummary {
  totalVisits: number;
  totalLeadsSubmitted: number;
  whatsappBuyClicks: number;
  gumroadBuyClicks: number;
  conversionRate: number;
  countryBreakdown: Array<{
    country: string;
    visits: number;
    leads: number;
    whatsappClicks: number;
    gumroadClicks: number;
    cities: Array<{ city: string; count: number }>;
  }>;
}

export function isSubmittedLead(row: VisitorLeadRow): boolean {
  return Boolean(row.whatsapp_number && row.whatsapp_number.trim().length > 0);
}

export function computeAnalyticsSummary(rows: VisitorLeadRow[]): AnalyticsSummary {
  const totalVisits = rows.length;
  const totalLeadsSubmitted = rows.filter(isSubmittedLead).length;
  const whatsappBuyClicks = rows.filter((r) => Boolean(r.clicked_whatsapp)).length;
  const gumroadBuyClicks = rows.filter((r) => Boolean(r.clicked_gumroad)).length;
  const totalBuyClicks = rows.filter(
    (r) => Boolean(r.clicked_whatsapp) || Boolean(r.clicked_gumroad),
  ).length;

  const conversionRate =
    totalVisits > 0 ? (totalBuyClicks / totalVisits) * 100 : 0;

  const countryMap = new Map<
    string,
    {
      country: string;
      visits: number;
      leads: number;
      whatsappClicks: number;
      gumroadClicks: number;
      cityCounts: Map<string, number>;
    }
  >();

  for (const row of rows) {
    const countryName = row.country?.trim() || 'Unknown';
    let entry = countryMap.get(countryName);
    if (!entry) {
      entry = {
        country: countryName,
        visits: 0,
        leads: 0,
        whatsappClicks: 0,
        gumroadClicks: 0,
        cityCounts: new Map(),
      };
      countryMap.set(countryName, entry);
    }

    entry.visits += 1;
    if (isSubmittedLead(row)) {
      entry.leads += 1;
    }
    if (row.clicked_whatsapp) {
      entry.whatsappClicks += 1;
    }
    if (row.clicked_gumroad) {
      entry.gumroadClicks += 1;
    }

    const cityName = row.city?.trim();
    if (cityName) {
      entry.cityCounts.set(cityName, (entry.cityCounts.get(cityName) || 0) + 1);
    }
  }

  const countryBreakdown = Array.from(countryMap.values())
    .map((item) => ({
      country: item.country,
      visits: item.visits,
      leads: item.leads,
      whatsappClicks: item.whatsappClicks,
      gumroadClicks: item.gumroadClicks,
      cities: Array.from(item.cityCounts.entries())
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.visits - a.visits || b.leads - a.leads);

  return {
    totalVisits,
    totalLeadsSubmitted,
    whatsappBuyClicks,
    gumroadBuyClicks,
    conversionRate,
    countryBreakdown,
  };
}
