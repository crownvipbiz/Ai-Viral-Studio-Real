/**
 * ============================================================================
 * OWNER ADMIN CONFIGURATION
 * ============================================================================
 * Replace the placeholder password below with your own private password,
 * or configure `VITE_ADMIN_PASSWORD` in your environment variables.
 *
 * Secret Admin Access:
 *   - Route: https://your-domain.com/admin  or  https://your-domain.com/#admin
 *   - Footer: Subtle lock icon at bottom-right corner of footer
 * ============================================================================
 */
export const ADMIN_DASHBOARD_PASSWORD: string =
  import.meta.env.VITE_ADMIN_PASSWORD || 'viralstudio2026';

export const ADMIN_ROUTES = ['/admin', '/admin/'] as const;
export const ADMIN_HASH = '#admin';

/**
 * ============================================================================
 * SUPABASE CONFIGURATION
 * ============================================================================
 * Configured with project URL and public browser anon key (safe for client RLS).
 * Can also be overridden via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 * ============================================================================
 */
export type AnalyticsStorageProvider = 'supabase' | 'local';

export const STORAGE_PROVIDER: AnalyticsStorageProvider = 'supabase';

export const SUPABASE_CONFIG = {
  url:
    import.meta.env.VITE_SUPABASE_URL ||
    'https://lshbawluyptymiquxwsd.supabase.co',
  anonKey:
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxzaGJhd2x1eXB0eW1pcXV4d3NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NTEyOTAsImV4cCI6MjExMjIyNzI5MH0.GIyvwGwao7uDLTTmPlKbYkVYwcduzzWNO35L8t6J24E',
  tableName: 'visitor_leads',
} as const;
