import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  MessageCircle,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ADMIN_DASHBOARD_PASSWORD,
  SUPABASE_CONFIG,
} from '../config/adminConfig';
import {
  computeAnalyticsSummary,
  fetchVisitorLeads,
  getRowCity,
  getRowCountry,
  getRowGumroadClicked,
  getRowTrafficSource,
  getRowWhatsAppClicked,
  resetAllVisitorLeads,
  subscribeToVisitorLeads,
  type TrafficSource,
  type VisitorLeadRow,
} from '../services/analyticsService';

interface AdminPortalProps {
  onExitAdmin: () => void;
}

type TableFilter =
  | 'all'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'whatsapp'
  | 'gumroad';
type DatePresetFilter = 'all' | 'today' | 'last7' | 'thisMonth' | 'custom';

const SUPABASE_SETUP_SQL = `create table if not exists public.visitor_leads (
  id uuid default gen_random_uuid() primary key,
  session_id text unique not null,
  traffic_source text default 'Direct / Other',
  ip_country text default 'Unknown',
  ip_city text,
  device_type text,
  browser_os text,
  whatsapp_clicked boolean default false,
  gumroad_clicked boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.visitor_leads enable row level security;

create policy "Allow anon read/write visitor_leads"
  on public.visitor_leads
  for all
  to anon
  using (true)
  with check (true);

alter publication supabase_realtime add table public.visitor_leads;`;

const SOURCE_STYLE: Record<
  TrafficSource,
  { badge: string; bar: string; accent: string }
> = {
  Instagram: {
    badge: 'border-pink-200 bg-pink-50 text-pink-700',
    bar: 'from-pink-500 to-amber-400',
    accent: 'text-pink-700',
  },
  Facebook: {
    badge: 'border-blue-200 bg-blue-50 text-blue-700',
    bar: 'from-blue-600 to-sky-400',
    accent: 'text-blue-700',
  },
  TikTok: {
    badge: 'border-zinc-300 bg-zinc-100 text-zinc-800',
    bar: 'from-zinc-700 to-red-500',
    accent: 'text-zinc-800',
  },
  'Direct / Other': {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    bar: 'from-amber-400 to-yellow-400',
    accent: 'text-amber-700',
  },
};

function formatTimestamp(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLocalMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const AdminPortal: React.FC<AdminPortalProps> = memo(({ onExitAdmin }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [rows, setRows] = useState<VisitorLeadRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('supabase');
  const [syncError, setSyncError] = useState<string | undefined>();
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toISOString(),
  );
  const [copiedSql, setCopiedSql] = useState(false);

  // Date & Month Filters (affect KPIs, Traffic Sources, Country Breakdown, Table, and CSV)
  const [datePreset, setDatePreset] = useState<DatePresetFilter>('all');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Table Search & Action Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [tableFilter, setTableFilter] = useState<TableFilter>('all');
  const [countryFilter, setCountryFilter] = useState('all');

  // Reset Data Confirmation Modal & Toast
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'warning';
    message: string;
  } | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'warning', message: string) => {
      setToast({ type, message });
    },
    [],
  );

  const fetchRequestIdRef = useRef(0);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!showResetConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isResetting) {
        setShowResetConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showResetConfirm, isResetting]);

  useEffect(() => {
    try {
      sessionStorage.removeItem('ai_viral_studio_admin_auth');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const refreshData = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;
    const requestId = ++fetchRequestIdRef.current;
    if (!silent) {
      setLoading(true);
    }
    const result = await fetchVisitorLeads();
    if (requestId !== fetchRequestIdRef.current) return;
    setRows(result.rows);
    setDataSource(result.source);
    setSyncError(result.errorMessage);
    setLastSyncedAt(new Date().toISOString());
    if (!silent) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    void refreshData({ silent: false });
    const unsubscribe = subscribeToVisitorLeads(() => {
      void refreshData({ silent: true });
    });
    return unsubscribe;
  }, [isAuthenticated, refreshData]);

  // Build available Month + Year selector options (last 12 months + any months present in dataset)
  const monthOptions = useMemo(() => {
    const monthSet = new Set<string>();
    const now = new Date();
    for (let i = 0; i < 12; i += 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthSet.add(getLocalMonthKey(d));
    }
    rows.forEach((r) => {
      const ts = r.updated_at || r.created_at;
      if (!ts) return;
      const d = new Date(ts);
      if (!Number.isNaN(d.getTime())) {
        monthSet.add(getLocalMonthKey(d));
      }
    });
    return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  }, [rows]);

  // Apply Date / Month filter across ALL dashboard KPIs, source breakdown, country breakdown, table, and CSV
  const dateFilteredRows = useMemo(() => {
    if (datePreset === 'all' && !selectedMonth && !selectedDate) {
      return rows;
    }

    const now = new Date();
    const todayKey = getLocalDateKey(now);
    const thisMonthKey = getLocalMonthKey(now);

    const sevenDaysStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 6,
    );
    sevenDaysStart.setHours(0, 0, 0, 0);

    return rows.filter((row) => {
      const rawTs = row.updated_at || row.created_at;
      if (!rawTs) return false;
      const d = new Date(rawTs);
      if (Number.isNaN(d.getTime())) return false;

      if (selectedDate) {
        return getLocalDateKey(d) === selectedDate;
      }
      if (selectedMonth) {
        return getLocalMonthKey(d) === selectedMonth;
      }
      if (datePreset === 'today') {
        return getLocalDateKey(d) === todayKey;
      }
      if (datePreset === 'last7') {
        return d.getTime() >= sevenDaysStart.getTime();
      }
      if (datePreset === 'thisMonth') {
        return getLocalMonthKey(d) === thisMonthKey;
      }
      return true;
    });
  }, [rows, datePreset, selectedMonth, selectedDate]);

  const summary = useMemo(
    () => computeAnalyticsSummary(dateFilteredRows),
    [dateFilteredRows],
  );

  const distinctCountries = useMemo(() => {
    const set = new Set<string>();
    dateFilteredRows.forEach((r) => {
      set.add(getRowCountry(r));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [dateFilteredRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateFilteredRows.filter((row) => {
      const rowCountry = getRowCountry(row);
      const rowCity = getRowCity(row) || '';
      const rowSource = getRowTrafficSource(row);
      const waClicked = getRowWhatsAppClicked(row);
      const gumroadClicked = getRowGumroadClicked(row);

      if (countryFilter !== 'all' && rowCountry !== countryFilter) {
        return false;
      }

      if (tableFilter === 'instagram' && rowSource !== 'Instagram') return false;
      if (tableFilter === 'facebook' && rowSource !== 'Facebook') return false;
      if (tableFilter === 'tiktok' && rowSource !== 'TikTok') return false;
      if (tableFilter === 'whatsapp' && !waClicked) return false;
      if (tableFilter === 'gumroad' && !gumroadClicked) return false;

      if (!q) return true;

      return (
        rowSource.toLowerCase().includes(q) ||
        rowCountry.toLowerCase().includes(q) ||
        rowCity.toLowerCase().includes(q) ||
        (row.device_type || '').toLowerCase().includes(q) ||
        (row.browser_os || '').toLowerCase().includes(q)
      );
    });
  }, [dateFilteredRows, searchQuery, tableFilter, countryFilter]);

  const handleSelectPreset = (preset: Exclude<DatePresetFilter, 'custom'>) => {
    setDatePreset(preset);
    setSelectedMonth('');
    setSelectedDate('');
  };

  const handleSelectMonth = (monthVal: string) => {
    setSelectedMonth(monthVal);
    setSelectedDate('');
    setDatePreset(monthVal ? 'custom' : 'all');
  };

  const handleSelectDate = (dateVal: string) => {
    setSelectedDate(dateVal);
    setSelectedMonth('');
    setDatePreset(dateVal ? 'custom' : 'all');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPassword = passwordInput.trim();
    if (!cleanedPassword) {
      setLoginError('Please enter your admin password.');
      return;
    }
    if (cleanedPassword !== ADMIN_DASHBOARD_PASSWORD) {
      setLoginError('Incorrect password. Please try again.');
      return;
    }
    setLoginError('');
    setPasswordInput('');
    setIsAuthenticated(true);
  };

  const handleLockPortal = () => {
    setIsAuthenticated(false);
  };

  const handleConfirmReset = async () => {
    if (isResetting) return;
    setIsResetting(true);
    const result = await resetAllVisitorLeads();
    setRows([]);
    setLastSyncedAt(new Date().toISOString());
    setCountryFilter('all');
    setSearchQuery('');
    setTableFilter('all');
    setDatePreset('all');
    setSelectedMonth('');
    setSelectedDate('');
    setIsResetting(false);
    setShowResetConfirm(false);

    if (result.success) {
      showToast(
        'success',
        'All visitor records deleted and dashboard metrics reset to 0.',
      );
    } else {
      showToast(
        'warning',
        `Local cache cleared, Supabase notice: ${result.errorMessage || 'check policy'}`,
      );
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Date & Time',
      'Traffic Source',
      'IP Country',
      'IP City',
      'Device Type',
      'Browser & OS',
      'WhatsApp Clicked',
      'Gumroad Clicked',
    ];

    const csvRows = filteredRows.map((row) => [
      formatTimestamp(row.updated_at || row.created_at),
      getRowTrafficSource(row),
      getRowCountry(row),
      getRowCity(row) || '—',
      row.device_type || 'Unknown',
      row.browser_os || 'Unknown',
      getRowWhatsAppClicked(row) ? 'Yes' : 'No',
      getRowGumroadClicked(row) ? 'Yes' : 'No',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...csvRows]
        .map((line) => line.map((cell) => escapeCsvCell(cell)).join(','))
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `ai-viral-studio-traffic-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-extrabold tracking-tight text-zinc-800">
              AI Viral Studio{' '}
              <span className="font-script text-lg text-red-600" aria-hidden="true">
                ✦
              </span>
            </span>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Site</span>
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-zinc-800">
                Owner Admin Panel
              </h1>
              <p className="text-xs text-zinc-500">
                Enter your private password to view live visits, traffic sources &amp; click metrics.
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold tracking-wide text-zinc-700"
              >
                Admin Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter admin password"
                  aria-invalid={loginError ? 'true' : undefined}
                  className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 pr-11 py-2 text-base sm:text-sm text-zinc-800 placeholder:text-zinc-400 transition-colors focus:outline-none ${
                    loginError
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-zinc-300 focus:border-amber-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 flex min-h-[36px] min-w-[36px] -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {loginError && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {loginError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="cta-glow-red inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Lock className="h-4 w-4" />
              <span>Unlock Dashboard</span>
            </button>
          </form>

          <p className="mt-5 border-t border-zinc-100 pt-4 text-[11px] leading-relaxed text-zinc-500">
            Protected access — password is required each time you open the Admin Portal or refresh the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-800">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-4 top-16 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg sm:inset-x-auto sm:right-4 sm:max-w-sm ${
            toast.type === 'success'
              ? 'border-green-200 bg-white text-green-800 shadow-green-200/40'
              : 'border-amber-200 bg-white text-amber-800 shadow-amber-200/40'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-zinc-400 hover:text-zinc-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-800/45 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-400/20">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="reset-confirm-title"
                  className="font-display text-lg font-extrabold text-zinc-800"
                >
                  Reset All Dashboard Data?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                  Are you sure you want to permanently delete all recorded visits and reset all traffic &amp; click metrics to zero?
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetConfirm(false)}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => void handleConfirmReset()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-70"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                <span>{isResetting ? 'Resetting...' : 'Delete All & Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-extrabold tracking-tight text-zinc-800 whitespace-nowrap">
              AI Viral Studio
            </span>
            <span className="text-zinc-300" aria-hidden="true">
              /
            </span>
            <span className="text-xs font-medium text-zinc-600 sm:text-sm whitespace-nowrap">
              Live Traffic &amp; Clicks
            </span>
            <span
              className={`hidden text-xs font-medium md:inline ${
                dataSource === 'supabase' ? 'text-green-700' : 'text-amber-700'
              }`}
            >
              · {dataSource === 'supabase' ? 'Supabase Realtime Connected' : 'Local Cache Mode'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                dataSource === 'supabase'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{dataSource === 'supabase' ? 'Live Synced' : 'Local Cache'}</span>
            </span>

            <button
              type="button"
              onClick={() => void refreshData({ silent: false })}
              disabled={loading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRows.length === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Data</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Live Site</span>
            </button>

            <button
              type="button"
              onClick={handleLockPortal}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-800 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6">
        {/* Conditional Supabase Table / RLS Setup Helper */}
        {syncError && (
          <section className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs text-zinc-700">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold text-zinc-800">
                    Supabase notice ({SUPABASE_CONFIG.tableName}): {syncError}
                  </p>
                  <p className="mt-0.5 text-zinc-600">
                    Showing cached local records until the{' '}
                    <code className="font-mono">visitor_leads</code> table &amp; anon policy are ready in your Supabase SQL Editor.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-amber-50"
              >
                {copiedSql ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-600" />
                    <span>SQL Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Table SQL</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Date & Month Filter Bar */}
        <section
          aria-label="Date and Month Filters"
          className="rounded-xl border border-zinc-200 bg-white p-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-600">
                <Calendar className="h-3.5 w-3.5 text-amber-600" />
                <span>Timeframe:</span>
              </div>

              <div
                role="group"
                aria-label="Quick date presets"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5"
              >
                {(
                  [
                    { id: 'all', label: 'All Time' },
                    { id: 'today', label: 'Today' },
                    { id: 'last7', label: 'Last 7 Days' },
                    { id: 'thisMonth', label: 'This Month' },
                  ] as const
                ).map((preset) => {
                  const active =
                    datePreset === preset.id && !selectedMonth && !selectedDate;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white font-semibold text-zinc-800 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Specific Month Selector */}
              <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-initial">
                <label
                  htmlFor="admin-month-filter"
                  className="text-xs font-medium text-zinc-500 whitespace-nowrap"
                >
                  Month:
                </label>
                <select
                  id="admin-month-filter"
                  value={selectedMonth}
                  onChange={(e) => handleSelectMonth(e.target.value)}
                  className={`min-h-[38px] w-full min-w-0 rounded-lg border bg-white px-2.5 py-1 text-base sm:w-auto sm:text-xs font-medium focus:border-amber-500 focus:outline-none ${
                    selectedMonth
                      ? 'border-amber-400 text-zinc-800'
                      : 'border-zinc-300 text-zinc-700'
                  }`}
                >
                  <option value="">All Months</option>
                  {monthOptions.map((mKey) => (
                    <option key={mKey} value={mKey}>
                      {formatMonthLabel(mKey)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Specific Calendar Date Picker */}
              <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-initial">
                <label
                  htmlFor="admin-date-filter"
                  className="text-xs font-medium text-zinc-500 whitespace-nowrap"
                >
                  Date:
                </label>
                <input
                  id="admin-date-filter"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleSelectDate(e.target.value)}
                  className={`min-h-[38px] w-full min-w-0 rounded-lg border bg-white px-2.5 py-1 text-base sm:w-auto sm:text-xs font-medium tabular-nums focus:border-amber-500 focus:outline-none ${
                    selectedDate
                      ? 'border-amber-400 text-zinc-800'
                      : 'border-zinc-300 text-zinc-700'
                  }`}
                />
              </div>

              {(selectedMonth || selectedDate || datePreset !== 'all') && (
                <button
                  type="button"
                  onClick={() => handleSelectPreset('all')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-800"
                >
                  <X className="h-3 w-3" />
                  <span>Clear Filter</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 1. Primary KPI Cards */}
        <section aria-label="Summary Metrics">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-xl font-extrabold text-zinc-800 sm:text-2xl">
              Real-Time Overview
            </h1>
            <p className="text-xs text-zinc-500 tabular-nums">
              Last synced: {formatTimestamp(lastSyncedAt)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>Total Website Visits</span>
                <MousePointerClick className="h-4 w-4 text-zinc-400" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-zinc-800 tabular-nums">
                {summary.totalVisits}
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                Anonymous visitor sessions
              </p>
            </div>

            <div className="rounded-xl border border-green-500/40 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-green-700">
                <span>WhatsApp Buy Clicks</span>
                <MessageCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-green-700 tabular-nums">
                {summary.whatsappBuyClicks}
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                Visitors clicking WhatsApp CTA
              </p>
            </div>

            <div className="rounded-xl border border-amber-400/60 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-amber-700">
                <span>Gumroad Buy Clicks</span>
                <ShoppingBag className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
                {summary.gumroadBuyClicks}
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                International Gumroad clicks
              </p>
            </div>

            <div className="rounded-xl border border-red-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-red-700">
                <span>CTA Conversion Rate</span>
                <TrendingUp className="h-4 w-4 text-red-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-red-600 tabular-nums">
                {summary.conversionRate.toFixed(1)}%
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                Buy click share of visits
              </p>
            </div>
          </div>
        </section>

        {/* 2. Traffic Source Breakdown */}
        <section
          aria-label="Traffic Source Breakdown"
          className="rounded-xl border border-zinc-200 bg-white p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-red-600" />
              <h2 className="font-display text-base font-bold text-zinc-800">
                Traffic Source Breakdown
              </h2>
            </div>
            <span className="text-xs text-zinc-500">
              Auto-detected via URL tags, in-app browsers &amp; referrer
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {summary.trafficSourceBreakdown.map((item) => {
              const style = SOURCE_STYLE[item.source];
              return (
                <div
                  key={item.source}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      {item.source}
                    </span>
                    <span className="font-mono text-xs font-semibold text-zinc-600 tabular-nums">
                      {item.sharePercent}%
                    </span>
                  </div>

                  <div className={`mt-3 font-mono text-2xl font-bold tabular-nums ${style.accent}`}>
                    {item.visits}
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {item.visits === 1 ? 'visit' : 'visits'} recorded
                  </p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${style.bar}`}
                      style={{ width: `${item.sharePercent}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-2.5 text-[11px] text-zinc-600 tabular-nums">
                    <span>
                      WhatsApp:{' '}
                      <strong className="font-mono text-green-700">
                        {item.whatsappClicks}
                      </strong>
                    </span>
                    <span>
                      Gumroad:{' '}
                      <strong className="font-mono text-amber-700">
                        {item.gumroadClicks}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. IP-Detected Country Breakdown */}
        <section
          aria-label="IP-Detected Country Breakdown"
          className="rounded-xl border border-zinc-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-amber-600" />
              <h2 className="font-display text-base font-bold text-zinc-800">
                IP-Detected Country Breakdown
              </h2>
            </div>
            <span className="text-xs text-zinc-500 tabular-nums">
              {summary.countryBreakdown.length} active regions
            </span>
          </div>

          {summary.countryBreakdown.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-zinc-500">
              No visitor traffic matches the selected timeframe.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="px-5 py-3">Country</th>
                    <th className="px-5 py-3">Top IP Cities</th>
                    <th className="px-5 py-3 text-right">Visits</th>
                    <th className="px-5 py-3 text-right">WhatsApp</th>
                    <th className="px-5 py-3 text-right">Gumroad</th>
                    <th className="px-5 py-3 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {summary.countryBreakdown.map((row) => {
                    const pct = Math.min(
                      100,
                      Math.round((row.visits / Math.max(summary.totalVisits, 1)) * 100),
                    );
                    const cityText = row.cities
                      .slice(0, 3)
                      .map((c) => `${c.city} (${c.count})`)
                      .join(', ');

                    return (
                      <tr key={row.country} className="hover:bg-zinc-50/70">
                        <td className="px-5 py-3 font-semibold text-zinc-800">
                          {row.country}
                        </td>
                        <td className="px-5 py-3 text-xs text-zinc-600">
                          {cityText || 'IP / Timezone detected'}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs font-medium text-zinc-700 tabular-nums">
                          {row.visits}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-green-700 tabular-nums">
                          {row.whatsappClicks}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                          {row.gumroadClicks}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-red-500 to-amber-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-9 font-mono text-xs text-zinc-600 tabular-nums">
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 4. Live Visitor Sessions Table */}
        <section
          aria-label="Live Visitor Sessions Table"
          className="rounded-xl border border-zinc-200 bg-white"
        >
          <div className="flex flex-col gap-4 border-b border-zinc-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-zinc-800">
                Live Visitor Sessions ({filteredRows.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Updates live via Supabase Realtime whenever visitors land or click WhatsApp / Gumroad buttons.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Box */}
              <div className="relative min-w-[180px] flex-1 sm:flex-initial">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search source, country, city, device..."
                  aria-label="Search visitor sessions"
                  className="min-h-[38px] w-full rounded-lg border border-zinc-300 bg-white pl-8 pr-3 py-1.5 text-base sm:text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Country Dropdown Filter */}
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                aria-label="Filter by country"
                className="min-h-[38px] rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-base sm:text-xs font-medium text-zinc-700 focus:border-amber-500 focus:outline-none"
              >
                <option value="all">All Countries</option>
                {distinctCountries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>

              {/* Segmented Filter */}
              <div
                role="group"
                aria-label="Filter visitor sessions"
                className="inline-flex max-w-full flex-wrap items-center rounded-lg border border-zinc-200 bg-zinc-100 p-0.5"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'instagram', label: 'Instagram' },
                    { id: 'facebook', label: 'Facebook' },
                    { id: 'tiktok', label: 'TikTok' },
                    { id: 'whatsapp', label: 'WhatsApp' },
                    { id: 'gumroad', label: 'Gumroad' },
                  ] as const
                ).map((tab) => {
                  const active = tableFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTableFilter(tab.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white font-semibold text-zinc-800 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredRows.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-zinc-500">
              {dateFilteredRows.length === 0
                ? 'No visitor sessions recorded for the selected date/month.'
                : 'No records match your current search or filters.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="px-4 py-3">Traffic Source</th>
                    <th className="px-4 py-3">IP Country</th>
                    <th className="px-4 py-3">IP City</th>
                    <th className="px-4 py-3">Device &amp; OS</th>
                    <th className="px-4 py-3 text-center">WhatsApp Clicked</th>
                    <th className="px-4 py-3 text-center">Gumroad Clicked</th>
                    <th className="px-4 py-3 text-right">Date / Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredRows.map((row) => {
                    const source = getRowTrafficSource(row);
                    const style = SOURCE_STYLE[source];
                    const waClicked = getRowWhatsAppClicked(row);
                    const gumroadClicked = getRowGumroadClicked(row);

                    return (
                      <tr key={row.session_id} className="hover:bg-zinc-50/70">
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                          >
                            {source}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-zinc-800">
                          {getRowCountry(row)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-600">
                          {getRowCity(row) || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-xs text-zinc-600">
                          <span className="font-semibold text-zinc-700">
                            {row.device_type}
                          </span>{' '}
                          <span className="text-zinc-400">·</span>{' '}
                          <span>{row.browser_os}</span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                              waClicked
                                ? 'border border-green-200 bg-green-50 text-green-700'
                                : 'border border-zinc-200 bg-zinc-50 text-zinc-500'
                            }`}
                          >
                            {waClicked ? 'Yes' : 'No'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
                              gumroadClicked
                                ? 'border border-amber-200 bg-amber-50 text-amber-700'
                                : 'border border-zinc-200 bg-zinc-50 text-zinc-500'
                            }`}
                          >
                            {gumroadClicked ? 'Yes' : 'No'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs text-zinc-500 tabular-nums">
                          {formatTimestamp(row.updated_at || row.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
});

AdminPortal.displayName = 'AdminPortal';
